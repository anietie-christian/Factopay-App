import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import NotificationsScreen from '../screens/Main/NotificationsScreen';
import KycSubmitScreen from '../screens/kyc/KycSubmitScreen';
import KycStatusScreen from '../screens/kyc/KycStatusScreen';
import SendMoneyScreen from '../screens/transfer/SendMoneyScreen';
import TransferStatusScreen from '../screens/transfer/TransferStatusScreen';
import TransactionDetailScreen from '../screens/transfer/TransactionDetailScreen';
import SelectRecipientScreen from '../screens/transfer/SelectRecipientScreen';
import AddRecipientScreen from '../screens/transfer/AddRecipientScreen';
import TransferReviewScreen from '../screens/transfer/TransferReviewScreen';
import KycIntroScreen from '../screens/kyc/KycIntroScreen';
import KycDocumentScreen from '../screens/kyc/KycDocumentScreen';
import KycSelfieScreen from '../screens/kyc/KycSelfieScreen';
import KycRejectedScreen from '../screens/kyc/KycRejectedScreen';
import SettingsScreen from '../screens/Main/SettingsScreen';
import { EditProfileScreen } from '../screens/Main/EditProfileScreen';
import { ActiveSessionsScreen } from '../screens/Main/ActiveSessionsScreen';
import { ChangePasswordScreen } from '../screens/Main/ChangePasswordScreen';
import { MfaSetupScreen } from '../screens/Main/MfaSetupScreen';
import { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="KycSubmit" component={KycSubmitScreen} />
      <Stack.Screen name="KycStatus" component={KycStatusScreen} />
      <Stack.Screen name="SendMoney" component={SendMoneyScreen} />
      <Stack.Screen name="TransferStatus" component={TransferStatusScreen} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
      <Stack.Screen name="SelectRecipient" component={SelectRecipientScreen} />
      <Stack.Screen name="AddRecipient" component={AddRecipientScreen} />
      <Stack.Screen name="TransferReview" component={TransferReviewScreen} />
      <Stack.Screen name="KycIntro" component={KycIntroScreen} />
      <Stack.Screen name="KycDocument" component={KycDocumentScreen} />
      <Stack.Screen name="KycSelfie" component={KycSelfieScreen} />
      <Stack.Screen name="KycRejected" component={KycRejectedScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ActiveSessions" component={ActiveSessionsScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="MfaSetup" component={MfaSetupScreen} />
    </Stack.Navigator>
  );
};
