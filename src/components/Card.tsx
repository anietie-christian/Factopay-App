import React from 'react';
import { View, ViewProps, StyleSheet, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { useTheme } from '../theme/theme';

export interface CardProps extends ViewProps {
  onPress?: () => void;
  elevationVariant?: 'flat' | 'raised';
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  style, 
  onPress, 
  elevationVariant = 'flat',
  ...props 
}) => {
  const { colors, spacing, radii, elevation } = useTheme();

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.md,
      borderColor: colors.outlineVariant,
      borderWidth: elevationVariant === 'flat' ? 1 : 0,
      ...elevation[elevationVariant],
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity 
        style={cardStyle} 
        onPress={onPress} 
        activeOpacity={0.7}
        {...(props as TouchableOpacityProps)}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
});
