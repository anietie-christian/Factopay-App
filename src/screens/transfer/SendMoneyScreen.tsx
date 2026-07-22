import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { transferApi, FxQuote } from '../../api/transferApi';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { getFriendlyErrorMessage } from '../../utils/errorMapper';
import { useNetInfo } from '@react-native-community/netinfo';

const COUNTRIES = [
  { id: 'EUR', name: 'Europe', flag: '🇪🇺' },
  { id: 'GBP', name: 'UK', flag: '🇬🇧' },
  { id: 'INR', name: 'India', flag: '🇮🇳' },
];

export const SendMoneyScreen = ({ navigation }: any) => {
  const [targetCurrency, setTargetCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1000');
  
  const [quote, setQuote] = useState<FxQuote | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isQuoting, setIsQuoting] = useState(false);
  const [isInitiating, setIsInitiating] = useState(false);
  const netInfo = useNetInfo();
  const isOffline = netInfo.isConnected === false;
  
  const idempotencyKeyRef = useRef<string>(Math.random().toString(36).substring(2, 15));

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
      idempotencyKeyRef.current = Math.random().toString(36).substring(2, 15); // new idempotency key for new quote
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', getFriendlyErrorMessage('NETWORK_ERROR'));
    } finally {
      setIsQuoting(false);
    }
  }, [amount, targetCurrency, isOffline]);

  // Debounced quote fetch
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchQuote();
    }, 500);
    return () => clearTimeout(handler);
  }, [amount, targetCurrency, fetchQuote]);

  // Timer countdown
  useEffect(() => {
    if (!quote) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setQuote(null); // Quote expired
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [quote]);

  const handleNext = async () => {
    if (isOffline) {
      Alert.alert('Offline', getFriendlyErrorMessage('NETWORK_ERROR'));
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

    try {
      setIsInitiating(true);
      const res = await transferApi.initiateTransfer(
        quote.quoteId,
        'mock_recipient_123',
        idempotencyKeyRef.current,
        amt
      );
      
      // Navigate to status screen
      navigation.navigate('TransferStatus', { transferId: res.id });
    } catch (err: any) {
      const errorMsg = getFriendlyErrorMessage(err.message);
      if (err.message === 'FX_QUOTE_EXPIRED') {
        Alert.alert('Quote Expired', errorMsg, [
          { text: 'OK', onPress: () => fetchQuote() }
        ]);
      } else {
        Alert.alert('Transfer Error', errorMsg);
      }
    } finally {
      setIsInitiating(false);
    }
  };

  const receiveAmount = quote ? (parseFloat(amount || '0') * quote.rate).toFixed(2) : '0.00';
  const progressWidth = ((30 - timeLeft) / 30) * 100;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top App Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.primary}>Send Money</Typography>
        <TouchableOpacity>
          <MaterialIcons name="notifications-none" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Progress Indicator */}
        <View style={styles.section}>
          <View style={styles.stepHeader}>
            <Typography variant="labelSm" color={colors.primary}>STEP 1 OF 4</Typography>
            <Typography variant="labelSm" color={colors.onSurfaceVariant}>Country & Amount</Typography>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '25%' }]} />
          </View>
        </View>

        {/* Destination Country */}
        <View style={styles.section}>
          <Typography variant="labelSm" color={colors.onSurfaceVariant} style={{ marginBottom: spacing.sm }}>
            Destination Country
          </Typography>
          
          <View style={styles.countriesGrid}>
            {COUNTRIES.map((country) => (
              <TouchableOpacity
                key={country.id}
                style={[
                  styles.countryCard,
                  targetCurrency === country.id && styles.countryCardSelected
                ]}
                onPress={() => setTargetCurrency(country.id)}
              >
                <Typography style={styles.flagIcon}>{country.flag}</Typography>
                <Typography 
                  variant="labelSm" 
                  color={targetCurrency === country.id ? colors.onSurface : colors.onSurfaceVariant}
                >
                  {country.name}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Amount Send */}
        <View style={styles.amountCard}>
          <View style={styles.amountHeader}>
            <Typography variant="labelSm" color={colors.onSurfaceVariant}>YOU SEND</Typography>
            <Typography variant="labelSm" color={colors.secondary}>Balance: $4,250.00</Typography>
          </View>
          <View style={styles.inputRow}>
            <Typography variant="h1" color={colors.onSurface}>$</Typography>
            <TextInput
              style={styles.amountInput}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={colors.outlineVariant}
            />
            <View style={styles.currencyBadge}>
              <Typography variant="labelSm">USD</Typography>
            </View>
          </View>
        </View>

        {/* FX Rate Lock Ticker */}
        <View style={styles.tickerContainer}>
          <View style={styles.tickerBadge}>
            <MaterialIcons name="timer" size={16} color={colors.primary} />
            <Typography variant="dataMd" color={colors.primary} style={styles.rateText}>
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
            <View style={styles.timerBar}>
               <View style={[styles.timerFill, { width: `${progressWidth}%` }]} />
            </View>
          )}
        </View>

        {/* Amount Receive */}
        <View style={styles.receiveCard}>
          <MaterialIcons name="payments" size={40} color="rgba(0, 104, 122, 0.1)" style={styles.bgIcon} />
          <Typography variant="labelSm" color={colors.primary} style={{ marginBottom: spacing.xs }}>
            THEY RECEIVE
          </Typography>
          <View style={styles.inputRow}>
            <Typography variant="h1" color={colors.primary}>
              {targetCurrency === 'EUR' ? '€' : targetCurrency === 'GBP' ? '£' : '₹'}
            </Typography>
            <Typography variant="h1" color={colors.primary} style={styles.receiveText}>
              {isQuoting ? '...' : receiveAmount}
            </Typography>
            <View style={[styles.currencyBadge, { backgroundColor: 'rgba(95, 195, 220, 0.3)' }]}>
              <Typography variant="labelSm" color={colors.onPrimaryContainer}>{targetCurrency}</Typography>
            </View>
          </View>
        </View>

        <View style={styles.feeInfo}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <MaterialIcons name="bolt" size={14} color={colors.onSurfaceVariant} />
            <Typography variant="labelSm" color={colors.onSurfaceVariant}>Usually arrives in 5 minutes</Typography>
          </View>
          <Typography variant="labelSm" color={colors.onSurfaceVariant}>Fee: $1.99</Typography>
        </View>
      </ScrollView>

      {/* Fixed Bottom CTA */}
      <View style={styles.footer}>
        <Button 
          title={!quote ? "Get Quote" : "Next"} 
          onPress={!quote ? () => fetchQuote() : handleNext} 
          isLoading={isInitiating}
          disabled={isInitiating || isQuoting || !amount}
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
  section: { marginBottom: spacing.xl },
  stepHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  progressBar: { height: 4, backgroundColor: colors.surfaceContainer, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  
  countriesGrid: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'space-between' },
  countryCard: { 
    flex: 1, 
    padding: spacing.md, 
    alignItems: 'center', 
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'rgba(110, 121, 124, 0.2)', // outline/20
    borderRadius: 12,
  },
  countryCardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: 'rgba(0, 104, 122, 0.05)',
  },
  flagIcon: { fontSize: 28, marginBottom: spacing.xs },
  
  amountCard: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(110, 121, 124, 0.1)',
  },
  amountHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  amountInput: {
    flex: 1,
    fontFamily: 'Hanken Grotesk', // Matches h1
    fontSize: 28,
    fontWeight: '700',
    color: colors.onSurface,
    padding: 0,
  },
  currencyBadge: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  tickerContainer: { alignItems: 'center', paddingVertical: spacing.xs, marginVertical: spacing.sm },
  tickerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 104, 122, 0.05)',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 104, 122, 0.1)',
    gap: spacing.sm,
  },
  rateText: { fontWeight: '700' },
  timerBar: { width: 150, height: 2, backgroundColor: colors.surfaceContainer, marginTop: 4, borderRadius: 1 },
  timerFill: { height: '100%', backgroundColor: colors.primary },

  receiveCard: {
    backgroundColor: 'rgba(95, 195, 220, 0.1)',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 104, 122, 0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  receiveText: { flex: 1 },
  bgIcon: { position: 'absolute', top: -5, right: -5, transform: [{ rotate: '-12deg' }] },
  
  feeInfo: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.sm, marginTop: spacing.xs },
  
  footer: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    padding: spacing.marginMobile, 
    backgroundColor: 'rgba(251, 249, 248, 0.9)', 
  },
});

export default SendMoneyScreen;
