import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';

export interface AvatarProps {
  name: string;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 40 }) => {
  const { colors } = useTheme();

  // Simple string hash for consistent colors
  const hash = name.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
  const bgColors = [colors.primary, colors.secondary, colors.success, colors.warning];
  const bgColor = bgColors[hash % bgColors.length];
  
  // Extract initials (first letter of first and last word)
  const parts = name.trim().split(' ').filter(Boolean);
  let initials = '?';
  if (parts.length === 1) {
    initials = parts[0].charAt(0).toUpperCase();
  } else if (parts.length > 1) {
    initials = `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }

  // Determine text color based on background luminance (simplified: primary/success use onPrimary, secondary/warning use darker)
  const isDarkBg = bgColor === colors.primary || bgColor === colors.success;
  const textColor = isDarkBg ? colors.onPrimary : colors.text;

  return (
    <View style={[
      styles.container,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bgColor,
      }
    ]}>
      <Typography 
        variant="labelSm" 
        style={{ color: textColor, fontSize: size * 0.4 }}
      >
        {initials}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
