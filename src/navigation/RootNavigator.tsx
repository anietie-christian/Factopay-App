import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthStack } from './AuthStack';
import { MainStack } from './MainStack';
import { useAuthStore } from '../store/authStore';
import { TokenStore } from '../storage/tokenStore';
import { ActivityIndicator, View } from 'react-native';
import { GlobalNetworkBanner } from '../components/GlobalNetworkBanner';
import { useAppLock } from '../hooks/useAppLock';
import { AppLockScreen } from '../screens/Main/AppLockScreen';
import { FactoPaySplash } from '../components/FactoPaySplash';

export const RootNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSplashFinished, setIsSplashFinished] = useState(false);
  const { isLocked, authenticate, failedAttempts, forceLogout } = useAppLock();

  useEffect(() => {
    const checkToken = async () => {
      const accessToken = await TokenStore.getAccessToken();
      const refreshToken = await TokenStore.getRefreshToken();
      if (accessToken && refreshToken) {
        // Assume authenticated if tokens exist. Interceptor will handle refresh if invalid.
        await login(accessToken, refreshToken);
      }
      setIsAuthReady(true);
    };

    checkToken();
  }, [login]);

  if (!isSplashFinished || !isAuthReady) {
    return (
      <FactoPaySplash 
        onFinish={() => setIsSplashFinished(true)} 
      />
    );
  }

  return (
    <>
      <GlobalNetworkBanner />
      <NavigationContainer>
        {isAuthenticated ? <MainStack /> : <AuthStack />}
      </NavigationContainer>
      {isLocked && (
        <AppLockScreen 
          onAuthenticate={authenticate} 
          onLogout={forceLogout} 
          failedAttempts={failedAttempts} 
        />
      )}
    </>
  );
};
