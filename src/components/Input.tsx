import React, { useState } from 'react';
import { View, TextInput, TextInputProps, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  style,
  onFocus,
  onBlur,
  editable = true,
  ...props
}) => {
  const { colors, spacing, radii, typography } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const getBorderColor = () => {
    if (error) return colors.error;
    if (isFocused) return colors.primary;
    return colors.outlineVariant;
  };

  const getBackgroundColor = () => {
    if (!editable) return colors.surfaceContainer;
    return colors.surface;
  };

  return (
    <View style={[styles.container, { marginBottom: spacing.md }]}>
      <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
        {label}
      </Typography>
      <View style={[
        styles.inputContainer,
        {
          borderColor: getBorderColor(),
          borderWidth: isFocused ? 2 : 1,
          borderRadius: radii.md,
          backgroundColor: getBackgroundColor(),
          paddingHorizontal: spacing.md,
        }
      ]}>
        <TextInput
          {...props}
          style={[
            typography.bodyMd,
            styles.input,
            { color: editable ? colors.text : colors.textSecondary }
          ]}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          editable={editable}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={props.secureTextEntry && !isPasswordVisible}
          testID={props.testID || 'input-field'}
        />
        {props.secureTextEntry && (
          <TouchableOpacity 
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={{ paddingHorizontal: spacing.xs }}
            testID="password-toggle"
          >
            <MaterialIcons 
              name={isPasswordVisible ? 'visibility-off' : 'visibility'} 
              size={20} 
              color={colors.textSecondary} 
            />
          </TouchableOpacity>
        )}
        {error && <MaterialIcons name="error-outline" size={20} color={colors.error} style={{ marginLeft: spacing.xs }} />}
      </View>
      {(error || helperText) && (
        <Typography 
          variant="caption" 
          color={error ? colors.error : colors.textSecondary}
          style={{ marginTop: spacing.xs }}
        >
          {error || helperText}
        </Typography>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
  },
  input: {
    flex: 1,
    height: '100%',
  }
});
