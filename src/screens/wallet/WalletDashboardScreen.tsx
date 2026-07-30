import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../../navigation/types';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, RefreshControl, Animated, Platform } from 'react-native';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { BalanceDisplay } from '../../components/BalanceDisplay';
import { Skeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { Avatar } from '../../components/Avatar';
import { TransactionRow } from '../../components/TransactionRow';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { walletApi } from '../../api/walletApi';
import { kycApi } from '../../api/kycApi';
import { transferApi } from '../../api/transferApi';
import { WalletBalanceResponse, TransferResponse } from '../../api/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'WalletTab'>,
  NativeStackScreenProps<MainStackParamList>
>;

export default function WalletDashboardScreen({ navigation }: Props) {
  const { colors, spacing, radii } = useTheme();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const fadeAnim1 = useRef(new Animated.Value(0)).current;
  const fadeAnim2 = useRef(new Animated.Value(0)).current;
  const fadeAnim3 = useRef(new Animated.Value(0)).current;
  const fadeAnim4 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(fadeAnim1, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(fadeAnim2, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(fadeAnim3, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(fadeAnim4, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim1, fadeAnim2, fadeAnim3, fadeAnim4]);

  const { data: balanceData, isLoading: isLoadingBalance, refetch: refetchBalance, isFetching } = useQuery({
    queryKey: ['walletBalance'],
    queryFn: async () => {
      try {
        return await walletApi.getBalance();
      } catch (err: any) {
        if (err.response?.status === 404) {
          return { status: 'PROVISIONING' };
        }
        throw err;
      }
    },
    refetchInterval: (query) => (query.state.data as any)?.status === 'PROVISIONING' ? 3000 : false,
  });

  const { data: historyData, isLoading: isLoadingHistory, refetch: refetchHistory } = useQuery({
    queryKey: ['walletHistory'],
    queryFn: async () => {
      const response = await transferApi.listTransfers(1, 20).catch(() => ({ items: [], total: 0 }));
      return response.items;
    },
    enabled: (balanceData as any)?.status !== 'PROVISIONING',
  });

  const { data: kycData, refetch: refetchKyc } = useQuery({
    queryKey: ['kycStatus'],
    queryFn: kycApi.getKycStatus,
  });

  useFocusEffect(
    React.useCallback(() => {
      refetchBalance();
      if ((balanceData as any)?.status !== 'PROVISIONING') refetchHistory();
    }, [refetchBalance, refetchHistory, balanceData])
  );

  const onRefresh = () => {
    refetchBalance();
    refetchHistory();
    refetchKyc();
  };

  const isProvisioning = (balanceData as any)?.status === 'PROVISIONING' || isLoadingBalance;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <Animated.View style={[
        styles.header, 
        { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.md },
        { opacity: fadeAnim1, transform: [{ translateY: fadeAnim1.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }
      ]}>
        <View style={styles.headerRow}>
          <Avatar name="Christian" size={40} />
          <View style={[styles.headerText, { marginLeft: spacing.sm }]}>
            <Typography variant="caption" color={colors.textSecondary}>{getGreeting()}</Typography>
            {/* TODO: Replace with user profile firstName from GET /api/v1/users/profile */}
            <Typography variant="h3" color={colors.text}>Christian</Typography>
          </View>
        </View>
        <TouchableOpacity style={styles.bellIcon} onPress={() => navigation.navigate('Notifications')}>
          <MaterialIcons name="notifications-none" size={28} color={colors.text} />
          <View style={[styles.notificationDot, { backgroundColor: colors.error, borderColor: colors.background }]} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView 
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {(!kycData || kycData.status !== 'APPROVED' || kycData.kycTier === 'NONE') && (
          <TouchableOpacity 
            style={[styles.kycBanner, { backgroundColor: `${colors.warning}15`, borderColor: `${colors.warning}30` }]}
            onPress={() => navigation.navigate('KycStatus')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <MaterialIcons name="security" size={20} color={colors.warning} style={{ marginRight: spacing.sm }} />
              <Typography variant="bodyMd" color={colors.text} style={{ flex: 1 }}>
                Verify your identity to unlock higher transfer limits
              </Typography>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={colors.warning} />
          </TouchableOpacity>
        )}

        {/* Wallet Card Section */}
        <Animated.View style={[
          { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.md },
          { opacity: fadeAnim2, transform: [{ scale: fadeAnim2.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }
        ]}>
          <Animated.View style={{
            ...Platform.select({
              ios: {
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.2,
                shadowRadius: 20,
              },
              android: { elevation: 12 }
            })
          }}>
            <LinearGradient
              colors={['#0D9488', '#0F766E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: radii.xl, padding: spacing.xl }}
            >
              <View style={styles.cardHeader}>
                <Typography variant="labelSm" color="#FFFFFF" style={{ opacity: 0.9 }}>Total Balance</Typography>
                <MaterialIcons name="wifi-tethering" size={24} color="#FFFFFF" style={{ opacity: 0.9 }} />
              </View>
              
              {isProvisioning ? (
                <View style={{ marginVertical: spacing.xl }}>
                  <Skeleton height={56} width="80%" borderRadius={radii.md} />
                </View>
              ) : (
                <View style={{ marginVertical: spacing.lg, alignItems: 'flex-start' }}>
                  <BalanceDisplay 
                    amount={(balanceData as WalletBalanceResponse)?.balance || 0} 
                    currencyCode="USD" 
                    label=""
                  />
                </View>
              )}
              
              <View style={styles.cardFooter}>
                <Typography variant="bodyMd" color="#FFFFFF" style={{ opacity: 0.9, fontWeight: '500' }}>USD Account</Typography>
                <MaterialIcons name="credit-card" size={24} color="#FFFFFF" style={{ opacity: 0.9 }} />
              </View>
            </LinearGradient>
          </Animated.View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View style={[
          styles.actionsGrid, 
          { paddingHorizontal: spacing.marginMobile, marginVertical: spacing.lg },
          { opacity: fadeAnim3, transform: [{ translateY: fadeAnim3.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
        ]}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('SendMoney')} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: '#E6F4FE' }]}>
              <MaterialIcons name="send" size={26} color={colors.primary} />
            </View>
            <Typography variant="labelSm" color={colors.text} style={{ fontWeight: '600' }}>Send</Typography>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainer }]}>
              <MaterialIcons name="add" size={26} color={colors.text} />
            </View>
            <Typography variant="labelSm" color={colors.text} style={{ fontWeight: '600' }}>Top-up</Typography>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainer }]}>
              <MaterialIcons name="card-giftcard" size={26} color={colors.text} />
            </View>
            <Typography variant="labelSm" color={colors.text} style={{ fontWeight: '600' }}>Rewards</Typography>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('ProfileTab')} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainer }]}>
              <MaterialIcons name="more-horiz" size={26} color={colors.text} />
            </View>
            <Typography variant="labelSm" color={colors.text} style={{ fontWeight: '600' }}>More</Typography>
          </TouchableOpacity>
        </Animated.View>

        {/* Recent Transactions */}
        <Animated.View style={[
          { paddingHorizontal: spacing.marginMobile, marginTop: spacing.md },
          { opacity: fadeAnim4, transform: [{ translateY: fadeAnim4.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
        ]}>
          <View style={styles.historyHeader}>
            <Typography variant="h3" color={colors.text}>Recent Activity</Typography>
            <TouchableOpacity onPress={() => navigation.navigate('HistoryTab')}>
              <Typography variant="labelSm" color={colors.primary}>See All</Typography>
            </TouchableOpacity>
          </View>

          {isLoadingHistory ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              <Skeleton height={72} />
              <Skeleton height={72} />
              <Skeleton height={72} />
            </View>
          ) : historyData?.length === 0 ? (
            <EmptyState 
              iconName="receipt" 
              title="No recent transactions" 
              message="When you send or receive money, it will show up here."
            />
          ) : (
            <View style={{ gap: spacing.xs }}>
              {historyData?.map((tx, index) => (
                <TransactionRow 
                  key={index} 
                  transaction={tx} 
                  onPress={() => navigation.navigate('TransactionDetail', { transferId: tx.id })} 
                />
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerText: { justifyContent: 'center' },
  bellIcon: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
  notificationDot: {
    position: 'absolute', top: 8, right: 4,
    width: 10, height: 10, borderRadius: 5,
    borderWidth: 2
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionsGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
  },
  actionButton: { alignItems: 'center', width: '22%' },
  actionIcon: { 
    width: 56, height: 56, 
    borderRadius: 28, 
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  kycBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
});


