import React, { useEffect, useState } from 'react';
import { View, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { useQuery } from '@tanstack/react-query';
import { transferApi } from '../../api/transferApi';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';

export const TransferStatusScreen = ({ route, navigation }: NativeStackScreenProps<MainStackParamList, 'TransferStatus'>) => {
  const { transferId } = route.params;
  const { colors, spacing, radii } = useTheme();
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
        navigation.replace('Tabs'); // Replaced TransactionDetail with Home for now as it doesn't exist
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [status, navigation, transferId]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        
        {isLoading && pollingCount === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <View style={styles.content}>
            
            {(status === 'CREATED' || status === 'PROCESSING') && (
              <View style={styles.centerContainer}>
                <View style={[styles.spinnerContainer, { backgroundColor: `${colors.primary}1A`, borderRadius: radii.full, marginBottom: spacing.xl }]}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
                <Typography variant="h1" color={colors.text} style={styles.title}>
                  Processing Transfer
                </Typography>
                <Typography variant="bodyLg" color={colors.textSecondary} style={styles.subtitle}>
                  We are securely sending your funds.
                  {status === 'PROCESSING' && '\nConnecting to destination network...'}
                </Typography>
              </View>
            )}

            {status === 'COMPLETED' && (
              <View style={styles.centerContainer}>
                <View style={[styles.successIcon, { backgroundColor: `${colors.success}1A`, borderRadius: radii.full, marginBottom: spacing.xl }]}>
                  <MaterialIcons name="check" size={48} color={colors.success} />
                </View>
                <Typography variant="h1" color={colors.text} style={styles.title}>
                  Transfer Complete!
                </Typography>
                <Typography variant="bodyLg" color={colors.textSecondary} style={styles.subtitle}>
                  The money has been successfully sent.
                </Typography>
              </View>
            )}

            {status === 'FAILED' && (
              <View style={styles.centerContainer}>
                <View style={[styles.errorIcon, { backgroundColor: `${colors.error}1A`, borderRadius: radii.full, marginBottom: spacing.xl }]}>
                  <MaterialIcons name="error-outline" size={48} color={colors.error} />
                </View>
                <Typography variant="h1" color={colors.text} style={styles.title}>
                  Transfer Failed
                </Typography>
                <Typography variant="bodyLg" color={colors.textSecondary} style={styles.subtitle}>
                  Something went wrong with this transaction.
                </Typography>
                
                <Button 
                  title="Return to Home" 
                  onPress={() => navigation.navigate('Tabs')} 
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
  safeArea: { flex: 1 },
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center' },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinnerContainer: {
    width: 120, height: 120,
    alignItems: 'center', justifyContent: 'center',
  },
  successIcon: {
    width: 120, height: 120,
    alignItems: 'center', justifyContent: 'center',
  },
  errorIcon: {
    width: 120, height: 120,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { textAlign: 'center' },
  subtitle: { textAlign: 'center', marginTop: 8, maxWidth: 280 },
});

export default TransferStatusScreen;
