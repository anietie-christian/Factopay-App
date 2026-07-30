import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';

export interface BalanceDisplayProps {
  amount: number;
  currencyCode: string;
  label?: string;
  isMasked?: boolean;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({
  amount,
  currencyCode,
  label = 'Total Balance',
  isMasked = false,
}) => {
  const { colors, spacing } = useTheme();
  
  // Format based on currency (simple format)
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(amount);

  return (
    <View style={styles.container}>
      {label && (
        <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
          {label}
        </Typography>
      )}
      <Typography variant="heroBalance" color={colors.text}>
        {isMasked ? '****' : formatted}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
});
