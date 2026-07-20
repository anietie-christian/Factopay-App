import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { typography } from '../theme/typography';
import { colors } from '../theme/colors';

interface TypographyProps extends TextProps {
  variant?: keyof typeof typography;
  color?: string;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'bodyMd',
  color = colors.onSurface,
  style,
  children,
  ...props
}) => {
  const textStyle = typography[variant];

  return (
    <Text style={[textStyle, { color }, style]} {...props}>
      {children}
    </Text>
  );
};
