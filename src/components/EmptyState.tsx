import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { Button } from './Button';
import { useTheme } from '../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export interface EmptyStateProps {
  iconName: keyof typeof MaterialIcons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  iconName,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const { colors, spacing } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.surfaceContainer, marginBottom: spacing.md }]}>
        <MaterialIcons name={iconName} size={32} color={colors.textSecondary} />
      </View>
      
      <Typography variant="h3" color={colors.text} align="center" style={{ marginBottom: spacing.xs }}>
        {title}
      </Typography>
      
      {message && (
        <Typography variant="bodyMd" color={colors.textSecondary} align="center" style={{ marginBottom: spacing.lg }}>
          {message}
        </Typography>
      )}

      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} variant="outline" />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
