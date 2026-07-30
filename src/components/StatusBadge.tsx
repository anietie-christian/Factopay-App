import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';

export type StatusType = 'success' | 'warning' | 'error' | 'neutral';

export interface StatusBadgeProps {
  status: StatusType;
  label: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const { colors, spacing, radii } = useTheme();

  const getColors = () => {
    switch (status) {
      case 'success': return { bg: `${colors.success}1A`, text: colors.success }; // 10% opacity
      case 'warning': return { bg: `${colors.warning}1A`, text: colors.warning };
      case 'error': return { bg: `${colors.error}1A`, text: colors.error };
      case 'neutral': return { bg: colors.surfaceContainer, text: colors.textSecondary };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={[
      styles.badge,
      { backgroundColor: bg, borderRadius: radii.full, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs }
    ]}>
      <Typography variant="caption" style={{ color: text, fontWeight: '600' }}>
        {label}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});
