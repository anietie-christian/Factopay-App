import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView, ActivityIndicator, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { StatusBadge, StatusType } from '../../components/StatusBadge';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { kycApi } from '../../api/kycApi';

export const KycStatusScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'KycStatus'>) => {
  const { colors, spacing, radii } = useTheme();

  const { data: statusData, isLoading, isError } = useQuery({
    queryKey: ['kycStatus'],
    queryFn: kycApi.getKycStatus,
    retry: 1,
  });

  const getStatusProps = (): { type: StatusType, title: string, message: string, icon: keyof typeof MaterialIcons.glyphMap } => {
    switch (statusData?.status) {
      case 'APPROVED':
        return { type: 'success', title: 'Identity Verified', message: 'Your account is verified. Review your limits below.', icon: 'verified' };
      case 'PENDING':
        return { type: 'warning', title: 'Verification in Progress', message: 'We are reviewing your documents. This usually takes 5-10 minutes.', icon: 'hourglass-empty' };
      case 'REJECTED':
        return { type: 'error', title: 'Verification Failed', message: 'We could not verify your identity. Please resubmit your documents.', icon: 'error-outline' };
      default:
        return { type: 'warning', title: 'Action Required', message: 'Please verify your identity to unlock higher limits.', icon: 'info-outline' };
    }
  };

  const getUpgradeMessage = () => {
    switch (statusData?.kycTier) {
      case 'NONE':
      case 'TIER_1':
        return "Upload government ID to increase your limit to $10,000/month";
      case 'TIER_2':
        return "Upload proof of address to increase your limit to $50,000/month";
      case 'TIER_3':
        return "You have reached the maximum verification tier!";
      default:
        return "Complete verification to unlock higher limits.";
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const kycStatus = isError ? 'NOT_STARTED' : statusData?.status || 'NOT_STARTED';
  const props = getStatusProps();
  const limits = statusData?.limits;
  const usage = statusData?.usage;
  const kycTier = statusData?.kycTier || 'NONE';

  // Calculate progress
  const monthlyUsed = usage?.monthlyUsed || 0;
  const monthlyLimit = limits?.monthly || 100; // Default small fallback if no limit
  const progressPercent = Math.min((monthlyUsed / monthlyLimit) * 100, 100);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <View style={{ width: 24 }} />
        <Typography variant="h2" color={colors.text}>KYC Status</Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={styles.content}>
          <MaterialIcons name={props.icon} size={64} color={colors.primary} style={{ marginBottom: spacing.lg }} />
          <Typography variant="h1" color={colors.text} style={{ textAlign: 'center', marginBottom: spacing.md }}>
            {props.title}
          </Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ textAlign: 'center', marginBottom: spacing.xl }}>
            {props.message}
          </Typography>
          
          <StatusBadge status={(props as any).type} label={kycStatus as string} />
        </View>

        {/* Limits & Tier Card */}
        <Card elevationVariant="raised" style={{ padding: spacing.lg, marginVertical: spacing.xl }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
            <Typography variant="h3" color={colors.text}>Current Tier</Typography>
            <View style={[styles.tierBadge, { backgroundColor: `${colors.primary}20`, borderRadius: radii.sm }]}>
              <Typography variant="labelSm" color={colors.primary}>{kycTier.replace('_', ' ')}</Typography>
            </View>
          </View>

          {limits && usage && (
            <View style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
                <Typography variant="bodyMd" color={colors.textSecondary}>Monthly Usage</Typography>
                <Typography variant="bodyMd" color={colors.text}>
                  <Typography variant="bodyMd" color={colors.primary}>{formatCurrency(monthlyUsed)}</Typography> / {formatCurrency(monthlyLimit)}
                </Typography>
              </View>

              {/* Progress Bar Container */}
              <View style={[styles.progressContainer, { backgroundColor: colors.surfaceContainer, borderRadius: radii.full }]}>
                {/* Progress Fill */}
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      backgroundColor: progressPercent >= 90 ? colors.error : colors.primary,
                      borderRadius: radii.full,
                      width: `${progressPercent}%` 
                    }
                  ]} 
                />
              </View>
            </View>
          )}

          {kycTier !== 'TIER_3' && (
            <View style={[styles.upgradeBox, { backgroundColor: `${colors.secondary}10`, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.md }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
                <MaterialIcons name="trending-up" size={20} color={colors.secondary} style={{ marginRight: 8 }} />
                <Typography variant="h3" color={colors.secondary}>Upgrade Available</Typography>
              </View>
              <Typography variant="bodyMd" color={colors.textSecondary}>
                {getUpgradeMessage()}
              </Typography>
            </View>
          )}
        </Card>

        <View style={styles.footer}>
          {(kycStatus === 'NOT_STARTED' || kycStatus === 'REJECTED' || (kycStatus === 'APPROVED' && kycTier !== 'TIER_3')) ? (
            <Button 
              title={kycStatus === 'APPROVED' ? "Upgrade Tier" : "Start Verification"} 
              onPress={() => navigation.navigate('KycIntro')}
            />
          ) : (
            <Button 
              title="Return to Dashboard" 
              variant="outline"
              onPress={() => navigation.navigate('Tabs')}
            />
          )}
        </View>
      </ScrollView>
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
  container: { flexGrow: 1, justifyContent: 'space-between' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  progressContainer: {
    height: 8,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  upgradeBox: {
    borderWidth: 1,
    borderColor: 'transparent',
  },
  footer: { width: '100%', marginTop: 24 }
});

export default KycStatusScreen;