import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Typography } from './Typography';
import { Card } from './Card';
import { useTheme } from '../theme/theme';
import { TransferResponse } from '../api/types';

interface TransactionRowProps {
  transaction: TransferResponse;
  onPress?: () => void;
}

export const TransactionRow = ({ transaction, onPress }: TransactionRowProps) => {
  const { colors, spacing } = useTheme();

  // For this MVP, we assume all listed transactions are outbound transfers (sent money).
  // In a real app, we'd check if the user is the sender or receiver.
  const isOutbound = true; 

  const iconColor = isOutbound ? colors.error : colors.success;
  const iconBg = isOutbound ? `${colors.error}15` : `${colors.success}15`;
  const iconName = isOutbound ? 'arrow-upward' : 'arrow-downward';
  
  const sign = isOutbound ? '-' : '+';
  const displayAmount = `${sign}$${transaction.amount.toFixed(2)}`;

  const recipientLabel = transaction.recipientId 
    ? transaction.recipientId.slice(0, 8) + '...' 
    : 'Unknown';

  const dateStr = new Date(transaction.createdAt || Date.now()).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const content = (
    <Card elevationVariant="flat" style={styles.card}>
      <View style={styles.left}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <MaterialIcons name={iconName} size={22} color={iconColor} />
        </View>
        <View style={{ marginLeft: spacing.md }}>
          <Typography variant="bodyLg" color={colors.text} style={{ fontWeight: '600' }}>
            {isOutbound ? 'To' : 'From'} {recipientLabel}
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
            {dateStr} • {transaction.status}
          </Typography>
        </View>
      </View>
      <View style={styles.right}>
        <Typography variant="bodyLg" color={colors.text} style={{ fontWeight: '700' }}>
          {displayAmount}
        </Typography>
        <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 2, textAlign: 'right' }}>
          {transaction.targetCurrency}
        </Typography>
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 0,
    backgroundColor: 'transparent', // Allow parent background to show or stay clean
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: 8,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
