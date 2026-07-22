import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthStack } from './AuthStack';
import { MainStack } from './MainStack';
import { useAuthStore } from '../store/authStore';
import { TokenStore } from '../storage/tokenStore';
import { ActivityIndicator, View } from 'react-native';
import { GlobalNetworkBanner } from '../components/GlobalNetworkBanner';

export const RootNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const accessToken = await TokenStore.getAccessToken();
      const refreshToken = await TokenStore.getRefreshToken();
      if (accessToken && refreshToken) {
        // Assume authenticated if tokens exist. Interceptor will handle refresh if invalid.
        await login(accessToken, refreshToken);
      }
      setIsReady(true);
    };

    checkToken();
  }, [login]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <GlobalNetworkBanner />
      <NavigationContainer>
        {isAuthenticated ? <MainStack /> : <AuthStack />}
      </NavigationContainer>
    </>
  );
};
