import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import WalletDashboardScreen from '../screens/wallet/WalletDashboardScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import TransactionHistoryScreen from '../screens/transfer/TransactionHistoryScreen';
import RewardsScreen from '../screens/Main/RewardsScreen';
import { useTheme } from '../theme/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { TabParamList } from './types';
import { CustomTabBar } from '../components/CustomTabBar';

const Tab = createBottomTabNavigator<TabParamList>();

/**
 * Dummy component for the center "Send" tab.
 * Pressing it navigates to the SendMoney screen (handled via CustomTabBar).
 */
const SendPlaceholder = () => <View />;

export const TabNavigator = () => {
  const { bottom } = useSafeAreaInsets();
  const { colors, typography } = useTheme();

  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="WalletTab"
        component={WalletDashboardScreen}
        options={{ title: 'Wallet' }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={TransactionHistoryScreen}
        options={{ title: 'History' }}
      />
      <Tab.Screen
        name="SendTab"
        component={SendPlaceholder}
      />
      <Tab.Screen
        name="RewardsTab"
        component={RewardsScreen}
        options={{ title: 'Rewards' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};
