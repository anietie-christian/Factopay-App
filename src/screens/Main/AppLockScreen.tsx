import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, Animated, TouchableOpacity } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface AppLockScreenProps {
  onAuthenticate: () => Promise<boolean>;
  onLogout: () => void;
  failedAttempts: number;
}

export const AppLockScreen: React.FC<AppLockScreenProps> = ({ 
  onAuthenticate, 
  onLogout,
  failedAttempts
}) => {
  const { colors, spacing, radii } = useTheme();
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for the lock icon
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Shake animation when biometric fails
  useEffect(() => {
    if (failedAttempts > 0) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
      ]).start();
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [failedAttempts]);

  // Initial trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      onAuthenticate();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.logoPlaceholder, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="account-balance" size={32} color={colors.onPrimary} />
          </View>
          <Typography variant="h1" color={colors.text} style={{ marginTop: spacing.md }}>
            FactoPay
          </Typography>
        </View>

        <TouchableOpacity activeOpacity={0.8} onPress={onAuthenticate}>
          <Animated.View style={[
            styles.lockCircle, 
            { 
              backgroundColor: `${colors.primary}1A`, 
              borderColor: colors.primary,
              transform: [
                { scale: pulseAnim },
                { translateX: shakeAnim }
              ]
            }
          ]}>
            <MaterialIcons name="fingerprint" size={64} color={colors.primary} />
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.textContainer}>
          <Typography variant="h3" color={colors.text} align="center">
            App Locked
          </Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} align="center" style={{ marginTop: spacing.xs }}>
            Tap the sensor to unlock
          </Typography>
          {failedAttempts > 0 && (
            <Typography variant="bodyMd" color={colors.error} align="center" style={{ marginTop: spacing.md }}>
              {3 - failedAttempts} attempts remaining before logout
            </Typography>
          )}
        </View>
      </View>

      <View style={[styles.footer, { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl }]}>
        <Button 
          title="Use Password Instead" 
          variant="outline"
          onPress={onLogout} // Fallback to logout to re-enter password for now
          style={{ marginBottom: spacing.md }}
        />
        <Button 
          title="Log Out" 
          variant="destructive"
          onPress={onLogout} 
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  textContainer: {
    alignItems: 'center',
    height: 60,
  },
  footer: {
    width: '100%',
  }
});
