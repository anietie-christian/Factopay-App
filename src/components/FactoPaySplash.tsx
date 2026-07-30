import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';
import * as SplashScreen from 'expo-splash-screen';

export const FactoPaySplash = ({ onFinish }: { onFinish?: () => void }) => {
  const { colors } = useTheme();

  // Hide the native splash screen as soon as this component has laid out
  // (Meaning fonts and layout are ready, and this view is covering the screen)
  const onLayoutRootView = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch (e) {
      console.warn('Error hiding splash screen', e);
    }
  }, []);

  useEffect(() => {
    if (onFinish) {
      const timer = setTimeout(() => {
        onFinish();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [onFinish]);

  return (
    <View 
      style={[styles.container, { backgroundColor: colors.primary }]}
      onLayout={onLayoutRootView}
    >
      <View style={styles.iconContainer}>
        <MaterialIcons name="currency-exchange" size={80} color={colors.surface} />
      </View>
      <Typography variant="h2" color={colors.surface} style={{ marginTop: 24, fontWeight: '700' }}>
        FactoPay
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  }
});
