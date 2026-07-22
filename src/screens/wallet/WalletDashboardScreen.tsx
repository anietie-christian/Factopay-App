import React, { useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { WalletBalanceResponse, TransferResponse } from '../../api/types';
import { useFocusEffect } from '@react-navigation/native';

export const WalletDashboardScreen = ({ navigation }: any) => {

  const { data: balanceData, isLoading: isLoadingBalance, refetch: refetchBalance, error: balanceError } = useQuery({
    queryKey: ['walletBalance'],
    queryFn: async () => {
      try {
        const response = await apiClient.get<WalletBalanceResponse>('/api/v1/wallets/balance');
        return response.data;
      } catch (err: any) {
        if (err.response?.status === 404) {
          // Treat 404 "not found" as a loading state (auto-provisioning after KYC)
          return { status: 'PROVISIONING' };
        }
        throw err;
      }
    },
    // Poll every 3 seconds if provisioning
    refetchInterval: (query) => (query.state.data as any)?.status === 'PROVISIONING' ? 3000 : false,
  });

  const { data: historyData, isLoading: isLoadingHistory } = useQuery({
    queryKey: ['walletHistory'],
    queryFn: async () => {
      // Using the exact GET /wallets/ledger endpoint from the instructions
      const response = await apiClient.get<TransferResponse[]>('/api/v1/wallets/ledger').catch(() => ({ data: [] }));
      return response.data;
    },
    enabled: (balanceData as any)?.status !== 'PROVISIONING',
  });

  useFocusEffect(
    React.useCallback(() => {
      refetchBalance();
    }, [refetchBalance])
  );

  const isProvisioning = (balanceData as any)?.status === 'PROVISIONING' || isLoadingBalance;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Typography variant="h1" color={colors.primary}>FactoPay</Typography>
        <Typography 
          variant="labelSm" 
          color={colors.secondary} 
          style={{ textDecorationLine: 'underline' }}
          onPress={() => navigation.navigate('KycSubmit')}
        >
          [Dev: Run KYC]
        </Typography>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Wallet Cards Section */}
        <View style={styles.cardsContainer}>
          {isProvisioning ? (
            <Card variant="elevated" style={[styles.walletCard, styles.provisioningCard]}>
              <ActivityIndicator size="large" color={colors.onPrimary} />
              <Typography variant="bodyMd" color={colors.onPrimary} style={{marginTop: spacing.sm}}>
                Provisioning Wallet...
              </Typography>
            </Card>
          ) : (
            <Card variant="elevated" style={[styles.walletCard, { backgroundColor: '#1E7A93' }]}>
              <Typography variant="labelSm" color={colors.onPrimary}>Total Balance</Typography>
              <Typography variant="h1" color={colors.onPrimary} style={styles.balanceText}>
                ${(balanceData as WalletBalanceResponse)?.balance?.toFixed(2) || '0.00'}
              </Typography>
              <Typography variant="dataMd" color={colors.onPrimary} style={styles.currencyLabel}>
                USD Account
              </Typography>
            </Card>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('SendMoney')}>
            <View style={[styles.actionIcon, { backgroundColor: colors.primaryContainer }]} />
            <Typography variant="labelSm">Send</Typography>
          </TouchableOpacity>
          <View style={styles.actionButton}>
            <View style={[styles.actionIcon, { backgroundColor: colors.surfaceContainerHighest }]} />
            <Typography variant="labelSm">Top-up</Typography>
          </View>
          <View style={styles.actionButton}>
            <View style={[styles.actionIcon, { backgroundColor: colors.tertiaryContainer }]} />
            <Typography variant="labelSm">Rewards</Typography>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.historySection}>
          <Typography variant="h3" style={{ marginBottom: spacing.md }}>Recent Activity</Typography>

          {isLoadingHistory ? (
            <ActivityIndicator />
          ) : historyData?.length === 0 ? (
            <Card variant="outlined" style={styles.emptyState}>
              <Typography variant="bodyMd" color={colors.onSurfaceVariant}>
                No recent transactions
              </Typography>
            </Card>
          ) : (
            historyData?.map((tx, index) => (
              <Card key={index} variant="outlined" style={styles.txRow}>
                <Typography variant="bodyMd">Transfer to {tx.destinationAddress.slice(0,6)}...</Typography>
                <Typography variant="dataMd" color={colors.error}>-${tx.amount}</Typography>
              </Card>
            ))
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  header: { height: 56, paddingHorizontal: spacing.marginMobile, justifyContent: 'center' },
  container: { paddingBottom: spacing.xl },
  cardsContainer: { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.md },
  walletCard: { 
    height: 192, // h-48 equivalent
    justifyContent: 'center', 
    padding: spacing.lg,
  },
  provisioningCard: { backgroundColor: colors.surfaceTint, alignItems: 'center' },
  balanceText: { fontSize: 32, marginTop: spacing.xs, marginBottom: spacing.xl },
  currencyLabel: { position: 'absolute', bottom: spacing.lg, left: spacing.lg },
  actionsGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: spacing.marginMobile, 
    marginBottom: spacing.xl 
  },
  actionButton: { alignItems: 'center' },
  actionIcon: { width: 56, height: 56, borderRadius: radius.xl, marginBottom: spacing.xs },
  historySection: { paddingHorizontal: spacing.marginMobile },
  emptyState: { padding: spacing.xl, alignItems: 'center' },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
});

export default WalletDashboardScreen;
