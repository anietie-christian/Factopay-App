import React, { useEffect, useState } from 'react';
import { View, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useQuery } from '@tanstack/react-query';
import { transferApi } from '../../api/transferApi';
import { MaterialIcons } from '@expo/vector-icons';

export const TransferStatusScreen = ({ route, navigation }: any) => {
  const { transferId } = route.params;
  const [pollingCount, setPollingCount] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['transferStatus', transferId],
    queryFn: async () => {
      setPollingCount(prev => prev + 1);
      return transferApi.getTransferStatus(transferId);
    },
    // Exponential backoff logic for refetch interval (e.g., 2s, 4s, 8s max 10s)
    refetchInterval: (query) => {
      if (query.state.data?.status === 'COMPLETED' || query.state.data?.status === 'FAILED') {
        return false; // Stop polling
      }
      return Math.min(2000 * Math.pow(1.5, pollingCount), 10000);
    },
  });

  const status = data?.status || 'CREATED';

  useEffect(() => {
    if (status === 'COMPLETED' || status === 'FAILED') {
      // Small delay for user to see the success/fail state before navigating
      const timer = setTimeout(() => {
        navigation.replace('TransactionDetail', { transferId });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [status, navigation, transferId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {isLoading && pollingCount === 0 ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <View style={styles.content}>
            
            {(status === 'CREATED' || status === 'PROCESSING') && (
              <View style={styles.centerContainer}>
                <View style={styles.spinnerContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Processing Transfer
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  We are securely sending your funds.
                  {status === 'PROCESSING' && '\nConnecting to destination network...'}
                </Typography>
              </View>
            )}

            {status === 'COMPLETED' && (
              <View style={styles.centerContainer}>
                <View style={styles.successIcon}>
                  <MaterialIcons name="check" size={48} color={colors.primary} />
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Transfer Complete!
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  The money has been successfully sent.
                </Typography>
              </View>
            )}

            {status === 'FAILED' && (
              <View style={styles.centerContainer}>
                <View style={styles.errorIcon}>
                  <Typography variant="h1" color={colors.error}>!</Typography>
                </View>
                <Typography variant="h1" color={colors.onSurface} style={styles.title}>
                  Transfer Failed
                </Typography>
                <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
                  Something went wrong with this transaction.
                </Typography>
                
                <Button 
                  title="Return to Home" 
                  onPress={() => navigation.navigate('Home')} 
                  style={{marginTop: spacing.xl, width: '100%'}}
                />
              </View>
            )}
            
            {isError && (
              <View style={styles.centerContainer}>
                 <Typography variant="h2" color={colors.error}>Error fetching status</Typography>
                 <Button title="Retry" onPress={() => navigation.goBack()} style={{marginTop: spacing.md}} />
              </View>
            )}

          </View>
        )}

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
});

export default TransferStatusScreen;
