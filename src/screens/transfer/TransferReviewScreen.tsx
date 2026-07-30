import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useToast } from '../../context/ToastContext';
import * as Haptics from 'expo-haptics';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { transferApi } from '../../api/transferApi';
import { getFriendlyErrorMessage } from '../../utils/errorMapper';
import * as LocalAuthentication from 'expo-local-authentication';

export const TransferReviewScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'TransferReview'>) => {
  const { quote, amount, recipient } = route.params;
  const { colors, spacing, radii } = useTheme();
  const [isInitiating, setIsInitiating] = useState(false);

  const feeAmount = 1.99;
  const targetAmount = (parseFloat(amount) * quote.rate).toFixed(2);
  const totalCost = (parseFloat(amount) + feeAmount).toFixed(2);

  const handleConfirm = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const authResult = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirm Transfer with Face ID / Touch ID',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      if (!authResult.success) {
        Alert.alert('Authentication Failed', 'You must authenticate to confirm the transfer.');
        return;
      }
    }

    try {
      setIsInitiating(true);
      const idempotencyKey = crypto.randomUUID();
      
      const res = await transferApi.initiateTransfer(
        quote.quoteId,
        recipient.id,
        idempotencyKey,
        parseFloat(amount)
      );
      
      navigation.navigate('TransferStatus', { transferId: res.id });
    } catch (err: any) {
      console.error(err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(getFriendlyErrorMessage(err.message), 'error');
    } finally {
      setIsInitiating(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Review Transfer</Typography>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <Card elevationVariant="flat" style={{ marginBottom: spacing.md }}>
          <Typography variant="labelSm" color={colors.textSecondary}>RECIPIENT</Typography>
          <View style={styles.row}>
            <Typography variant="h3" color={colors.text}>{recipient.name}</Typography>
          </View>
          {recipient.bankName ? (
            <View style={styles.row}>
              <Typography variant="bodyMd" color={colors.textSecondary}>{recipient.bankName} • {recipient.accountNumber}</Typography>
            </View>
          ) : null}
        </Card>

        <Card elevationVariant="flat" style={{ marginBottom: spacing.md }}>
          <View style={styles.amountRow}>
            <Typography variant="labelSm" color={colors.textSecondary}>YOU SEND</Typography>
            <Typography variant="bodyLg" color={colors.text}>${parseFloat(amount).toFixed(2)} USD</Typography>
          </View>
          <View style={styles.amountRow}>
            <Typography variant="labelSm" color={colors.textSecondary}>FEES</Typography>
            <Typography variant="bodyLg" color={colors.text}>${feeAmount.toFixed(2)} USD</Typography>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.outlineVariant, marginVertical: spacing.md }]} />
          <View style={styles.amountRow}>
            <Typography variant="labelSm" color={colors.textSecondary}>TOTAL COST</Typography>
            <Typography variant="h2" color={colors.text}>${totalCost} USD</Typography>
          </View>
        </Card>

        <Card elevationVariant="flat" style={{ backgroundColor: `${colors.primary}1A`, borderColor: 'transparent' }}>
          <View style={styles.amountRow}>
            <Typography variant="labelSm" color={colors.primary}>THEY RECEIVE</Typography>
            <Typography variant="h2" color={colors.primary}>
              {quote.targetCurrency === 'EUR' ? '€' : quote.targetCurrency === 'GBP' ? '£' : '₹'}{targetAmount} {quote.targetCurrency}
            </Typography>
          </View>
          <View style={[styles.amountRow, { marginTop: spacing.sm }]}>
            <Typography variant="labelSm" color={colors.textSecondary}>EXCHANGE RATE</Typography>
            <Typography variant="caption" color={colors.textSecondary}>1 USD = {quote.rate} {quote.targetCurrency}</Typography>
          </View>
        </Card>
      </View>

      <View style={[styles.footer, { padding: spacing.marginMobile, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.outlineVariant }]}>
        <Button 
          title="Confirm & Send" 
          onPress={handleConfirm} 
          isLoading={isInitiating}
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
  row: { marginTop: 4 },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1 },
  footer: { 
    position: 'absolute',
    bottom: 0, left: 0, right: 0
  },
});
export default TransferReviewScreen;
