import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { useQuery } from '@tanstack/react-query';
import { transferApi } from '../../api/transferApi';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '../../components/Card';
import { Avatar } from '../../components/Avatar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';

export const TransactionDetailScreen = ({ route, navigation }: NativeStackScreenProps<MainStackParamList, 'TransactionDetail'>) => {
  const { transferId } = route.params;
  const { colors, spacing, radii } = useTheme();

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
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!transfer) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Typography variant="h2" color={colors.error}>Transfer Not Found</Typography>
          <Button title="Go Back" onPress={() => navigation.goBack()} style={{ marginTop: spacing.md }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Transaction</Typography>
        <TouchableOpacity>
          <MaterialIcons name="notifications-none" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.marginMobile, paddingBottom: 100 }}>
        
        {/* Status Header */}
        <View style={[styles.statusHeader, { marginTop: spacing.lg, marginBottom: spacing.xl }]}>
          <View style={[styles.successCircle, { backgroundColor: `${colors.success}1A`, borderRadius: radii.full, marginBottom: spacing.md }]}>
            <MaterialIcons name="check-circle" size={32} color={colors.success} />
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: `${colors.success}1A`, borderColor: `${colors.success}33`, borderRadius: radii.full }]}>
            <MaterialIcons name="check-circle" size={14} color={colors.success} style={{ marginRight: 4 }} />
            <Typography variant="labelSm" color={colors.success}>
              {transfer.status.charAt(0).toUpperCase() + transfer.status.slice(1).toLowerCase()}
            </Typography>
          </View>

          <Typography variant="h1" color={colors.text} style={{ marginTop: spacing.md, fontSize: 36 }}>
            ${transfer.amount.toFixed(2)}
          </Typography>
          <Typography variant="bodyMd" color={colors.textSecondary}>
            Sent to {transfer.recipientId === 'mock_recipient_123' ? 'Maria Silva' : transfer.recipientId}
          </Typography>
        </View>

        {/* Receipt Card */}
        <Card style={{ padding: spacing.md, gap: spacing.md }}>
          {/* Recipient Branding */}
          <View style={[styles.recipientSection, { gap: spacing.md, paddingBottom: spacing.md, borderBottomColor: colors.outlineVariant }]}>
            <Avatar name={transfer.recipientId === 'mock_recipient_123' ? 'Maria Silva' : transfer.recipientId} size={48} />
            <View>
              <Typography variant="labelSm" color={colors.textSecondary} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>Recipient</Typography>
              <Typography variant="h3" color={colors.text}>
                {transfer.recipientId === 'mock_recipient_123' ? 'Maria Silva' : transfer.recipientId}
              </Typography>
              <Typography variant="bodyMd" color={colors.textSecondary}>
                {transfer.recipientId === 'mock_recipient_123' ? 'maria.silva@email.com' : ''}
              </Typography>
            </View>
          </View>

          {/* Transaction Details */}
          <View style={{ gap: spacing.md, paddingVertical: spacing.sm }}>
            <View style={styles.detailRow}>
              <Typography variant="bodyMd" color={colors.textSecondary}>Tracking ID</Typography>
              <Typography variant="bodyLg" color={colors.text}>{transfer.id}</Typography>
            </View>
            <View style={styles.detailRow}>
              <Typography variant="bodyMd" color={colors.textSecondary}>Date & Time</Typography>
              <Typography variant="bodyLg" color={colors.text}>
                {transfer.completedAt ? new Date(transfer.completedAt).toLocaleString() : 'Pending'}
              </Typography>
            </View>
            <View style={styles.detailRow}>
              <Typography variant="bodyMd" color={colors.textSecondary}>Payment Method</Typography>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <MaterialIcons name="account-balance-wallet" size={18} color={colors.secondary} />
                <Typography variant="bodyLg" color={colors.text}>Facto Wallet (**** 8820)</Typography>
              </View>
            </View>
          </View>

          {/* Cost Breakdown */}
          <View style={{ backgroundColor: colors.surfaceContainer, borderRadius: radii.md, padding: spacing.md, gap: spacing.sm }}>
            <View style={styles.detailRow}>
              <Typography variant="bodyMd" color={colors.textSecondary}>Amount Sent</Typography>
              <Typography variant="bodyLg" color={colors.text}>${(transfer.amount - transfer.feeAmount).toFixed(2)}</Typography>
            </View>
            <View style={styles.detailRow}>
              <Typography variant="bodyMd" color={colors.textSecondary}>Transfer Fee</Typography>
              <Typography variant="bodyLg" color={colors.text}>${transfer.feeAmount.toFixed(2)}</Typography>
            </View>
            <View style={[styles.detailRow, { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
              <Typography variant="bodyMd" color={colors.textSecondary}>FX Rate</Typography>
              <Typography variant="bodyLg" color={colors.text}>1 USD = 0.92 EUR</Typography>
            </View>
            <View style={[styles.detailRow, { paddingTop: spacing.md, marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: `${colors.primary}1A` }]}>
              <Typography variant="h3" color={colors.primary}>Total Paid</Typography>
              <Typography variant="h3" color={colors.primary}>${transfer.amount.toFixed(2)}</Typography>
            </View>
          </View>
          
          {/* Map / Location Snippet Placeholder */}
          <View style={[styles.mapSnippet, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant, marginTop: spacing.sm, borderRadius: radii.md }]}>
            <View style={styles.mapOverlay}>
              <MaterialIcons name="location-on" size={14} color={colors.primary} />
              <Typography variant="labelSm" color={colors.text}>Transfer Location: Sao Paulo, BR</Typography>
            </View>
          </View>
        </Card>

        {/* Blockchain / Compliance Section */}
        <View style={{ marginTop: spacing.xl, padding: spacing.md, backgroundColor: `${colors.primary}0D`, borderRadius: radii.lg, borderWidth: 1, borderColor: `${colors.primary}1A` }}>
           <Typography variant="h3" color={colors.text} style={{marginBottom: spacing.xs}}>On-Chain Record</Typography>
           <Typography variant="bodyMd" color={colors.textSecondary} style={{marginBottom: spacing.md}}>
             This transfer is secured on the blockchain.
           </Typography>
           
           <Card elevationVariant="flat" style={{ padding: spacing.md }}>
             <Typography variant="labelSm" color={colors.textSecondary}>NETWORK</Typography>
             <Typography variant="bodyLg" color={colors.text} style={{marginBottom: spacing.sm}}>
               {blockchain?.network}
             </Typography>
             
             <Typography variant="labelSm" color={colors.textSecondary}>TRANSACTION HASH</Typography>
             <Typography variant="bodyMd" color={colors.secondary} numberOfLines={2}>
               {blockchain?.hash}
             </Typography>
           </Card>

           <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, justifyContent: 'center' }}>
             <MaterialIcons name="shield" size={16} color={colors.outlineVariant} />
             <Typography variant="labelSm" color={colors.outlineVariant} style={{marginLeft: 4}}>
               Audit placeholder: Verified by Chainalysis
             </Typography>
           </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.lg, paddingVertical: spacing.xs }}>
          <MaterialIcons name="info-outline" size={16} color={colors.textSecondary} />
          <Typography variant="labelSm" color={colors.textSecondary} style={{ marginLeft: 4 }}>
            Have a question? <Typography variant="labelSm" color={colors.primary}>Contact Support</Typography>
          </Typography>
        </View>

      </ScrollView>

      {/* Bottom Floating Action */}
      <View style={[styles.footer, { padding: spacing.marginMobile, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
        <Button 
          title="Share Receipt" 
          onPress={() => {}} 
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    height: 56, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
  },
  container: { flex: 1 },
  
  statusHeader: { alignItems: 'center' },
  successCircle: {
    width: 64, height: 64,
    alignItems: 'center', justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 1,
  },
  
  recipientSection: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
  },
  
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  
  mapSnippet: {
    height: 120,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 8, left: 8,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
  },
  
  footer: { 
    position: 'absolute', 
    bottom: 0, left: 0, right: 0, 
  },
});

export default TransactionDetailScreen;
