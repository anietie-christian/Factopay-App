import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useQuery } from '@tanstack/react-query';
import { transferApi } from '../../api/transferApi';
import { MaterialIcons } from '@expo/vector-icons';

export const TransactionDetailScreen = ({ route, navigation }: any) => {
  const { transferId } = route.params;

  const { data: transfer, isLoading: isTransferLoading } = useQuery({
    queryKey: ['transfer', transferId],
    queryFn: () => transferApi.getTransfer(transferId),
  });

  const { data: blockchain, isLoading: isBlockchainLoading } = useQuery({
    queryKey: ['blockchain', transferId],
    queryFn: () => transferApi.getBlockchainHash(transferId),
    enabled: !!transfer,
  });

  const isLoading = isTransferLoading || isBlockchainLoading;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!transfer) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Typography variant="h2" color={colors.error}>Transfer Not Found</Typography>
          <Button title="Go Back" onPress={() => navigation.goBack()} style={{ marginTop: spacing.md }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top App Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.primary}>Transaction</Typography>
        <TouchableOpacity>
          <MaterialIcons name="notifications-none" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* Status Header */}
        <View style={styles.statusHeader}>
          <View style={styles.successCircle}>
            <MaterialIcons name="check-circle" size={32} color={colors.onPrimaryContainer} />
          </View>
          
          <View style={styles.statusBadge}>
            <MaterialIcons name="check-circle" size={14} color="#15803d" style={{ marginRight: 4 }} />
            <Typography variant="labelSm" style={{ color: '#15803d' }}>
              {transfer.status.charAt(0).toUpperCase() + transfer.status.slice(1).toLowerCase()}
            </Typography>
          </View>

          <Typography variant="h1" color={colors.onSurface} style={styles.amountText}>
            ${transfer.amount.toFixed(2)}
          </Typography>
          <Typography variant="bodyMd" color={colors.onSurfaceVariant}>
            Sent to {transfer.recipientId === 'mock_recipient_123' ? 'Maria Silva' : transfer.recipientId}
          </Typography>
        </View>

        {/* Receipt Card */}
        <View style={styles.receiptContainer}>
          <View style={styles.receiptCard}>
            
            {/* Recipient Branding */}
            <View style={styles.recipientSection}>
              <View style={styles.avatar}>
                {/* Fallback avatar block */}
                <MaterialIcons name="person" size={24} color={colors.outlineVariant} />
              </View>
              <View>
                <Typography variant="labelSm" color={colors.onSurfaceVariant} style={styles.uppercase}>Recipient</Typography>
                <Typography variant="h3" color={colors.onSurface}>
                  {transfer.recipientId === 'mock_recipient_123' ? 'Maria Silva' : transfer.recipientId}
                </Typography>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>
                  {transfer.recipientId === 'mock_recipient_123' ? 'maria.silva@email.com' : ''}
                </Typography>
              </View>
            </View>

            {/* Transaction Details */}
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Tracking ID</Typography>
                <Typography variant="dataMd" color={colors.onSurface}>{transfer.id}</Typography>
              </View>
              <View style={styles.detailRow}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Date & Time</Typography>
                <Typography variant="dataMd" color={colors.onSurface}>
                  {transfer.completedAt ? new Date(transfer.completedAt).toLocaleString() : 'Pending'}
                </Typography>
              </View>
              <View style={styles.detailRow}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Payment Method</Typography>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <MaterialIcons name="account-balance-wallet" size={18} color={colors.secondary} />
                  <Typography variant="dataMd" color={colors.onSurface}>Facto Wallet (**** 8820)</Typography>
                </View>
              </View>
            </View>

            {/* Cost Breakdown */}
            <View style={styles.costBreakdown}>
              <View style={styles.detailRow}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Amount Sent</Typography>
                <Typography variant="dataMd" color={colors.onSurface}>${(transfer.amount - transfer.feeAmount).toFixed(2)}</Typography>
              </View>
              <View style={styles.detailRow}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Transfer Fee</Typography>
                <Typography variant="dataMd" color={colors.onSurface}>${transfer.feeAmount.toFixed(2)}</Typography>
              </View>
              <View style={[styles.detailRow, styles.dividerTop]}>
                <Typography variant="bodyMd" color={colors.onSurfaceVariant}>FX Rate</Typography>
                <Typography variant="dataMd" color={colors.onSurface}>1 USD = 0.92 EUR</Typography>
              </View>
              <View style={[styles.detailRow, styles.dividerTopPrimary]}>
                <Typography variant="h3" color={colors.primary}>Total Paid</Typography>
                <Typography variant="h3" color={colors.primary}>${transfer.amount.toFixed(2)}</Typography>
              </View>
            </View>
            
            {/* Map / Location Snippet Placeholder */}
            <View style={styles.mapSnippet}>
              <View style={styles.mapOverlay}>
                <MaterialIcons name="location-on" size={14} color={colors.primary} />
                <Typography variant="labelSm" color={colors.onSurface}>Transfer Location: Sao Paulo, BR</Typography>
              </View>
            </View>

          </View>
        </View>

        {/* Blockchain / Compliance Section */}
        <View style={styles.blockchainSection}>
           <Typography variant="h3" color={colors.onSurface} style={{marginBottom: spacing.xs}}>On-Chain Record</Typography>
           <Typography variant="bodyMd" color={colors.onSurfaceVariant} style={{marginBottom: spacing.md}}>
             This transfer is secured on the blockchain.
           </Typography>
           
           <View style={styles.hashCard}>
             <Typography variant="labelSm" color={colors.onSurfaceVariant}>NETWORK</Typography>
             <Typography variant="dataMd" color={colors.onSurface} style={{marginBottom: spacing.sm}}>
               {blockchain?.network}
             </Typography>
             
             <Typography variant="labelSm" color={colors.onSurfaceVariant}>TRANSACTION HASH</Typography>
             <Typography variant="bodyMd" color={colors.secondary} numberOfLines={2}>
               {blockchain?.hash}
             </Typography>
           </View>

           {/* TODO: Swap for live compliance endpoint */}
           <View style={styles.complianceNote}>
             <MaterialIcons name="shield" size={16} color={colors.outline} />
             <Typography variant="labelSm" color={colors.outline} style={{marginLeft: 4}}>
               Audit placeholder: Verified by Chainalysis
             </Typography>
           </View>
        </View>

        <View style={styles.supportFooter}>
          <MaterialIcons name="info-outline" size={16} color={colors.onSurfaceVariant} />
          <Typography variant="labelSm" color={colors.onSurfaceVariant} style={{ marginLeft: 4 }}>
            Have a question? <Typography variant="labelSm" color={colors.primary}>Contact Support</Typography>
          </Typography>
        </View>

      </ScrollView>

      {/* Bottom Floating Action */}
      <View style={styles.footer}>
        <Button 
          title="Share Receipt" 
          onPress={() => {}} 
          icon={<MaterialIcons name="share" size={20} color={colors.onPrimary} />}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: { 
    height: 56, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: spacing.marginMobile,
    backgroundColor: colors.surface
  },
  container: { flex: 1 },
  content: { padding: spacing.marginMobile, paddingBottom: 100 },
  
  statusHeader: { alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.xl },
  successCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.1, shadowRadius: 2,
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 4,
    backgroundColor: '#dcfce7', // green-100
    borderColor: '#bbf7d0', // green-200
    borderWidth: 1,
    borderRadius: 16,
  },
  amountText: { marginTop: spacing.md, fontSize: 36 },
  
  receiptContainer: {
    position: 'relative',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  receiptCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: spacing.md,
    gap: spacing.md,
  },
  
  recipientSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    borderStyle: 'dashed',
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1, borderColor: colors.surfaceVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  uppercase: { textTransform: 'uppercase', letterSpacing: 1 },
  
  detailsList: { paddingVertical: spacing.sm, gap: spacing.md },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  
  costBreakdown: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 8,
    padding: spacing.md,
    gap: spacing.sm,
  },
  dividerTop: { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(189, 200, 204, 0.3)' },
  dividerTopPrimary: { paddingTop: spacing.md, marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(0, 104, 122, 0.1)' },
  
  mapSnippet: {
    height: 120,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    borderWidth: 1, borderColor: colors.outlineVariant,
    position: 'relative',
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 8, left: 8,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
  },

  blockchainSection: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: 'rgba(0, 104, 122, 0.03)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 104, 122, 0.1)',
  },
  hashCard: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  complianceNote: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: spacing.sm,
    justifyContent: 'center',
  },
  
  supportFooter: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.lg, paddingVertical: spacing.xs },
  
  footer: { 
    position: 'absolute', 
    bottom: 0, left: 0, right: 0, 
    padding: spacing.marginMobile, 
    backgroundColor: 'rgba(251, 249, 248, 0.9)', 
  },
});

export default TransactionDetailScreen;
