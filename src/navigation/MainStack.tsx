import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WalletDashboardScreen from '../screens/wallet/WalletDashboardScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import KycSubmitScreen from '../screens/kyc/KycSubmitScreen';
import KycStatusScreen from '../screens/kyc/KycStatusScreen';

const Stack = createNativeStackNavigator();

export const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={WalletDashboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="KycSubmit" component={KycSubmitScreen} />
      <Stack.Screen name="KycStatus" component={KycStatusScreen} />
    </Stack.Navigator>
  );
};
