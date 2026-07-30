import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';

interface PasswordStrengthProps {
  password?: string;
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password = '' }) => {
  const { colors, spacing, radii } = useTheme();

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  let strengthLabel = 'Weak';
  let strengthColor = colors.error;

  if (score >= 5) {
    strengthLabel = 'Very Strong';
    strengthColor = colors.success;
  } else if (score >= 4) {
    strengthLabel = 'Strong';
    strengthColor = colors.primary;
  } else if (score >= 3) {
    strengthLabel = 'Fair';
    strengthColor = colors.warning || '#f39c12';
  }

  const barWidth = `${(score / 5) * 100}%` as any;

  return (
    <View style={styles.container}>
      <View style={[styles.barBackground, { backgroundColor: colors.surfaceContainer, borderRadius: radii.full }]}>
        <View style={[styles.barFill, { backgroundColor: strengthColor, width: barWidth, borderRadius: radii.full }]} />
      </View>
      <View style={{ marginTop: spacing.xs, alignItems: 'flex-end' }}>
        <Typography variant="labelSm" color={score > 0 ? strengthColor : colors.textSecondary}>
          {score > 0 ? strengthLabel : 'Strength'}
        </Typography>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  barBackground: {
    height: 4,
    width: '100%',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
  },
});
