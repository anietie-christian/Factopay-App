import React from 'react';
import { 
  TouchableOpacity, 
  TouchableOpacityProps, 
  ActivityIndicator, 
  StyleSheet, 
  ViewStyle, 
  TextStyle 
} from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';
import * as Haptics from 'expo-haptics';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'outline';

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  isLoading?: boolean;
  textColor?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  isLoading = false,
  disabled,
  textColor,
  style,
  ...props
}) => {
  const { colors, spacing, radii } = useTheme();

  const getBackgroundColor = () => {
    if (disabled) return colors.surfaceContainer;
    switch (variant) {
      case 'primary': return colors.primary;
      case 'secondary': return colors.secondary;
      case 'destructive': return colors.error;
      case 'outline': return 'transparent';
    }
  };

  const getTextColor = () => {
    if (textColor) return textColor;
    if (disabled) return colors.textSecondary;
    switch (variant) {
      case 'primary': return colors.onPrimary;
      case 'secondary': return colors.onSecondary;
      case 'destructive': return colors.onPrimary;
      case 'outline': return colors.primary;
    }
  };

  const getBorder = () => {
    if (variant === 'outline') {
      return { borderWidth: 1, borderColor: disabled ? colors.outlineVariant : colors.primary };
    }
    return {};
  };

  const handlePress = (e: any) => {
    if (!disabled && !isLoading) {
      if (variant === 'destructive') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    if (props.onPress) {
      props.onPress(e);
    }
  };

  return (
    <TouchableOpacity
      disabled={disabled || isLoading}
      style={[
        styles.container,
        {
          backgroundColor: getBackgroundColor(),
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.xl,
          borderRadius: radii.full,
          ...getBorder(),
        },
        style
      ]}
      {...props}
      onPress={handlePress}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Typography variant="button" color={getTextColor()} align="center">
          {title}
        </Typography>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  }
});
