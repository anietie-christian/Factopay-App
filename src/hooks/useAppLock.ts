import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuthStore } from '../store/authStore';

const LOCK_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes

export const useAppLock = () => {
  const [isLocked, setIsLocked] = useState(false);
  const appState = useRef(AppState.currentState);
  const lastActiveTime = useRef(Date.now());
  const [failedAttempts, setFailedAttempts] = useState(0);
  
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLocked(false);
      return;
    }

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      // Transition from background/inactive to active
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        const timeElapsed = Date.now() - lastActiveTime.current;
        if (timeElapsed > LOCK_TIMEOUT_MS && isAuthenticated) {
          setIsLocked(true);
          setFailedAttempts(0);
        }
      }

      // Transition from active to background
      if (
        appState.current === 'active' &&
        nextAppState.match(/inactive|background/)
      ) {
        lastActiveTime.current = Date.now();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated]);

  const authenticate = async (): Promise<boolean> => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        // If device doesn't support biometrics or it's not set up, just unlock
        // In a real app, we might prompt for a PIN here instead
        setIsLocked(false);
        return true;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Factopay',
        fallbackLabel: 'Use Password',
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        setIsLocked(false);
        setFailedAttempts(0);
        return true;
      } else {
        const newAttempts = failedAttempts + 1;
        setFailedAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          // Force logout after 3 failed attempts
          setIsLocked(false);
          setFailedAttempts(0);
          logout();
        }
        return false;
      }
    } catch (e) {
      console.warn('Biometric auth failed', e);
      return false;
    }
  };

  const forceLogout = () => {
    setIsLocked(false);
    logout();
  };

  return {
    isLocked,
    authenticate,
    failedAttempts,
    forceLogout
  };
};
