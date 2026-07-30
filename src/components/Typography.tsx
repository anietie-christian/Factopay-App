import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '../theme/theme';

export type TypographyVariant = 
  | 'heroBalance' 
  | 'h1' 
  | 'h2' 
  | 'h3' 
  | 'bodyLg' 
  | 'bodyMd' 
  | 'caption' 
  | 'labelSm' 
  | 'button';

export interface TypographyProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'bodyMd',
  color,
  align = 'auto',
  style,
  children,
  ...props
}) => {
  const { colors, typography } = useTheme();

  return (
    <Text
      style={[
        typography[variant],
        { color: color || colors.text, textAlign: align },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};
