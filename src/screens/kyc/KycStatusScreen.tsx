import React from 'react';
import { View, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { KycStatusResponse, KycSubmitRequest } from '../../api/types';
import { useFocusEffect } from '@react-navigation/native';

export const KycStatusScreen = ({ navigation }: any) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['kycStatus'],
    queryFn: async () => {
      // Mocking 404 to return a mock response since backend is mocked for these endpoints
      try {
        const response = await apiClient.get<KycStatusResponse>('/api/v1/kyc/status');
        return response.data;
      } catch (err: any) {
        if (err.response?.status === 404) {
          return { status: 'PENDING' } as KycStatusResponse;
        }
        throw err;
      }
    },
    refetchInterval: (query) => {
      return query.state.data?.status === 'PENDING' ? 3000 : false;
    }
  });

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

  const resubmitMutation = useMutation({
    mutationFn: (data: KycSubmitRequest) => apiClient.post('/api/v1/kyc/submit', data),
    onSuccess: () => refetch(),
  });

  const handleResubmit = () => {
    // Workaround: Re-calling POST /kyc/submit again for resubmission as backend lacks dedicated endpoint
    resubmitMutation.mutate({ documentId: 'retry_doc', selfieId: 'retry_selfie' });
  };

  const status = data?.status || 'PENDING';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <View style={styles.content}>
            
            {status === 'PENDING' && (
              <View style={styles.centerContainer}>
                <View style={styles.spinnerContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Verifying your documents
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  This usually takes less than 2 minutes. We'll notify you the moment it's complete.
                </Typography>
                
                <Card variant="outlined" style={styles.statusCard}>
                  <Typography variant="labelSm">Identity Check</Typography>
                  <Typography variant="bodyMd" color={colors.onSurfaceVariant}>Information received</Typography>
                </Card>
              </View>
            )}

            {status === 'APPROVED' && (
              <View style={styles.centerContainer}>
                <View style={styles.successIcon}>
                  <Typography variant="h1" color={colors.primary}>✓</Typography>
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Verification Approved!
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  Your account is now fully unlocked.
                </Typography>
              </View>
            )}

            {status === 'REJECTED' && (
              <View style={styles.centerContainer}>
                <View style={styles.errorIcon}>
                  <Typography variant="h1" color={colors.error}>!</Typography>
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Verification Failed
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  {data?.rejectionReason || 'The submitted documents were unclear. Please try again.'}
                </Typography>
                
                <Button 
                  title="Try Again" 
                  onPress={handleResubmit} 
                  isLoading={resubmitMutation.isPending}
                  style={{marginTop: spacing.xl, width: '100%'}}
                />
              </View>
            )}

          </View>
        )}

        <View style={styles.footer}>
          <Button 
            title={status === 'APPROVED' ? "Continue to Wallet" : "Back to Home"}
            variant="outline"
            onPress={() => navigation.navigate('Home')} 
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  container: { flex: 1 },
  content: { flex: 1, padding: spacing.marginMobile, justifyContent: 'center' },
  centerContainer: { alignItems: 'center' },
  spinnerContainer: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(228, 246, 250, 0.5)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  successIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  errorIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.errorContainer,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: { textAlign: 'center' },
  subtitle: { textAlign: 'center', marginTop: spacing.sm, maxWidth: 280 },
  statusCard: { width: '100%', marginTop: spacing.xl },
  footer: { padding: spacing.marginMobile },
});

export default KycStatusScreen;
