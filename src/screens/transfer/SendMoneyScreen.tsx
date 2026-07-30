import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { transferApi, FxQuote } from '../../api/transferApi';
import { MaterialIcons } from '@expo/vector-icons';
import { getFriendlyErrorMessage } from '../../utils/errorMapper';
import { useNetInfo } from '@react-native-community/netinfo';

import { useQuery } from '@tanstack/react-query';
import { walletApi } from '../../api/walletApi';
import { WalletBalanceResponse, TransferResponse } from '../../api/types';
import { COUNTRIES } from '../../config/corridors';

export const SendMoneyScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'SendMoney'>) => {
  const { colors, spacing, radii, typography } = useTheme();
  
  const [targetCurrency, setTargetCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1000');

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ['walletBalance'],
    queryFn: async () => {
      const response = await walletApi.getBalance();
      return response;
    },
  });

  const walletBalance = balanceData?.balance || 0;
  const isInsufficientFunds = parseFloat(amount || '0') > walletBalance;
  
  const [quote, setQuote] = useState<FxQuote | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isQuoting, setIsQuoting] = useState(false);
  const [isInitiating, setIsInitiating] = useState(false);
  const netInfo = useNetInfo();
  const isOffline = netInfo.isConnected === false;
  
  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());

  const fetchQuote = useCallback(async (forcedAmount?: string) => {
    const amt = parseFloat(forcedAmount !== undefined ? forcedAmount : amount);
    if (isNaN(amt) || amt <= 0 || isOffline) {
      setQuote(null);
      return;
    }

    try {
      setIsQuoting(true);
      const newQuote = await transferApi.getQuote('USD', targetCurrency, amt);
      setQuote(newQuote);
      setTimeLeft(30);
      idempotencyKeyRef.current = crypto.randomUUID();
    } catch (err: any) {
      console.error(err);
      showToast(getFriendlyErrorMessage('NETWORK_ERROR'), 'error');
    } finally {
      setIsQuoting(false);
    }
  }, [amount, targetCurrency, isOffline]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchQuote();
    }, 500);
    return () => clearTimeout(handler);
  }, [amount, targetCurrency, fetchQuote]);

  useEffect(() => {
    if (!quote) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setQuote(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [quote]);

  const handleNext = async () => {
    if (isOffline) {
      showToast(getFriendlyErrorMessage('NETWORK_ERROR'), 'warning');
      return;
    }
    if (!quote) {
      Alert.alert('Quote Expired', getFriendlyErrorMessage('FX_QUOTE_EXPIRED'), [
        { text: 'Get New Quote', onPress: () => fetchQuote() }
      ]);
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;

    navigation.navigate('SelectRecipient', {
      quote,
      amount: amt.toString()
    });
  };

  const receiveAmount = quote ? (parseFloat(amount || '0') * quote.rate).toFixed(2) : '0.00';
  const progressWidth = ((30 - timeLeft) / 30) * 100;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Send Money</Typography>
        <TouchableOpacity>
          <MaterialIcons name="help-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.marginMobile, paddingBottom: 100 }}>
        {/* Progress Indicator */}
        <View style={{ marginBottom: spacing.xl }}>
          <View style={[styles.stepHeader, { marginBottom: spacing.xs }]}>
            <Typography variant="labelSm" color={colors.primary}>STEP 1 OF 4</Typography>
            <Typography variant="labelSm" color={colors.textSecondary}>Country & Amount</Typography>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.surfaceContainer, borderRadius: radii.full }]}>
            <View style={[styles.progressFill, { width: '25%', backgroundColor: colors.primary, borderRadius: radii.full }]} />
          </View>
        </View>

        {/* Destination Country */}
        <View style={{ marginBottom: spacing.xl }}>
          <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
            Destination Country
          </Typography>
          
          <View style={styles.countriesGrid}>
            {COUNTRIES.map((country) => (
              <TouchableOpacity
                key={country.id}
                style={[
                  styles.countryCard,
                  { backgroundColor: colors.surface, borderRadius: radii.lg, borderColor: colors.outlineVariant },
                  targetCurrency === country.id && { borderColor: colors.primary, backgroundColor: `${colors.primary}0D` }
                ]}
                onPress={() => setTargetCurrency(country.id)}
              >
                <Typography style={{ fontSize: 28, marginBottom: spacing.xs }}>{country.flag}</Typography>
                <Typography 
                  variant="labelSm" 
                  color={targetCurrency === country.id ? colors.text : colors.textSecondary}
                >
                  {country.name}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Amount Send */}
        <Card elevationVariant="flat" style={{ marginBottom: spacing.sm }}>
          <View style={[styles.amountHeader, { marginBottom: spacing.xs }]}>
            <Typography variant="labelSm" color={colors.textSecondary}>YOU SEND</Typography>
            <Typography variant="labelSm" color={isInsufficientFunds ? colors.error : colors.primary}>
              {isLoadingBalance ? 'Balance: ---' : `Balance: $${walletBalance.toFixed(2)}`}
            </Typography>
          </View>
          <View style={styles.inputRow}>
            <Typography variant="h1" color={colors.text}>$</Typography>
            <TextInput
              style={[
                styles.amountInput, 
                typography.h1, 
                { color: colors.text }
              ]}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={colors.outlineVariant}
            />
            <View style={[styles.currencyBadge, { backgroundColor: colors.surfaceContainer, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.full }]}>
              <Typography variant="labelSm">USD</Typography>
            </View>
          </View>
          {isInsufficientFunds && (
            <Typography variant="labelSm" color={colors.error} style={{ marginTop: spacing.xs }}>
              Insufficient funds
            </Typography>
          )}
        </Card>

        {/* FX Rate Lock Ticker */}
        <View style={[styles.tickerContainer, { marginVertical: spacing.sm }]}>
          <View style={[styles.tickerBadge, { backgroundColor: `${colors.primary}0D`, borderColor: `${colors.primary}1A`, borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }]}>
            <MaterialIcons name="timer" size={16} color={colors.primary} />
            <Typography variant="labelSm" color={colors.primary} style={{ fontWeight: '700' }}>
              1 USD = {quote ? quote.rate.toFixed(4) : '...'} {targetCurrency}
            </Typography>
            {quote ? (
              <Typography variant="labelSm" color={colors.primary} style={{opacity: 0.6}}>
                {timeLeft}s
              </Typography>
            ) : (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>
          {quote && (
            <View style={[styles.timerBar, { backgroundColor: colors.surfaceContainer, borderRadius: radii.full }]}>
               <View style={[styles.timerFill, { width: `${progressWidth}%`, backgroundColor: colors.primary, borderRadius: radii.full }]} />
            </View>
          )}
        </View>

        {/* Amount Receive */}
        <Card elevationVariant="flat" style={{ backgroundColor: `${colors.success}1A`, borderColor: 'transparent', overflow: 'hidden' }}>
          <MaterialIcons name="payments" size={40} color={`${colors.success}33`} style={styles.bgIcon} />
          <Typography variant="labelSm" color={colors.success} style={{ marginBottom: spacing.xs }}>
            THEY RECEIVE
          </Typography>
          <View style={styles.inputRow}>
            <Typography variant="h1" color={colors.success}>
              {targetCurrency === 'EUR' ? '€' : targetCurrency === 'GBP' ? '£' : '₹'}
            </Typography>
            <Typography variant="h1" color={colors.success} style={{ flex: 1 }}>
              {isQuoting ? '...' : receiveAmount}
            </Typography>
            <View style={[styles.currencyBadge, { backgroundColor: colors.success, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.full }]}>
              <Typography variant="labelSm" color={colors.onPrimary}>{targetCurrency}</Typography>
            </View>
          </View>
        </Card>

        <View style={[styles.feeInfo, { marginTop: spacing.xs, paddingHorizontal: spacing.sm }]}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <MaterialIcons name="bolt" size={14} color={colors.textSecondary} />
            <Typography variant="labelSm" color={colors.textSecondary}>Usually arrives in 5 minutes</Typography>
          </View>
          {/* TODO: Remove fallback $1.99 when backend fully supports fee estimation in quotes */}
          <Typography variant="labelSm" color={colors.textSecondary}>
            Fee: ${quote?.fee !== undefined ? quote.fee.toFixed(2) : '1.99'}
          </Typography>
        </View>
      </ScrollView>

      {/* Fixed Bottom CTA */}
      <View style={[styles.footer, { padding: spacing.marginMobile, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
        <Button 
          title={!quote ? "Get Quote" : "Next"} 
          onPress={!quote ? () => fetchQuote() : handleNext} 
          isLoading={isInitiating}
          disabled={isInitiating || isQuoting || !amount || isInsufficientFunds}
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
  stepHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  progressBar: { height: 4, overflow: 'hidden' },
  progressFill: { height: '100%' },
  
  countriesGrid: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  countryCard: { 
    flex: 1, 
    padding: 16, 
    alignItems: 'center', 
    borderWidth: 1,
  },
  
  amountHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amountInput: {
    flex: 1,
    padding: 0,
  },
  currencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  tickerContainer: { alignItems: 'center' },
  tickerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  timerBar: { width: 150, height: 2, marginTop: 4 },
  timerFill: { height: '100%' },

  bgIcon: { position: 'absolute', top: -5, right: -5, transform: [{ rotate: '-12deg' }] },
  
  feeInfo: { flexDirection: 'row', justifyContent: 'space-between' },
  
  footer: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
  },
});

export default SendMoneyScreen;
