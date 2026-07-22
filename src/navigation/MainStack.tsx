import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WalletDashboardScreen from '../screens/wallet/WalletDashboardScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import KycSubmitScreen from '../screens/kyc/KycSubmitScreen';
import KycStatusScreen from '../screens/kyc/KycStatusScreen';
import SendMoneyScreen from '../screens/transfer/SendMoneyScreen';
import TransferStatusScreen from '../screens/transfer/TransferStatusScreen';
import TransactionDetailScreen from '../screens/transfer/TransactionDetailScreen';

const Stack = createNativeStackNavigator();

export const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={WalletDashboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="KycSubmit" component={KycSubmitScreen} />
      <Stack.Screen name="KycStatus" component={KycStatusScreen} />
      <Stack.Screen name="SendMoney" component={SendMoneyScreen} />
      <Stack.Screen name="TransferStatus" component={TransferStatusScreen} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    </Stack.Navigator>
  );
};
