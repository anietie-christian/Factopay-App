import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { QueryClientProvider } from '@tanstack/react-query';
import { initSentry } from './src/monitoring/sentry';
import * as Sentry from '@sentry/react-native';
import { ToastProvider } from './src/context/ToastContext';

// Initialize monitoring
initSentry();

import { queryClient } from './src/lib/queryClient';

import {
  useFonts,
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
} from '@expo-google-fonts/hanken-grotesk';
import { View, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

function App() {
  const [fontsLoaded] = useFonts({
    'Hanken Grotesk': HankenGrotesk_400Regular,
    'HankenGrotesk-Regular': HankenGrotesk_400Regular,
    'HankenGrotesk-Medium': HankenGrotesk_500Medium,
    'HankenGrotesk-SemiBold': HankenGrotesk_600SemiBold,
    'HankenGrotesk-Bold': HankenGrotesk_700Bold,
  });

  if (!fontsLoaded) {
    // Return null while fonts load, native splash screen is kept visible by preventAutoHideAsync
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default Sentry.wrap(App);
