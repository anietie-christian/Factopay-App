import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Keyboard } from 'react-native';
import { useTheme } from '../theme/theme';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  length = 6,
  value,
  onChange,
  error,
  autoFocus = false,
}) => {
  const { colors, radii, spacing, typography } = useTheme();
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(autoFocus ? 0 : null);

  const handleChange = (text: string, index: number) => {
    // Handle paste
    if (text.length > 1) {
      const pasted = text.replace(/[^0-9]/g, '').slice(0, length);
      onChange(pasted);
      if (pasted.length > 0) {
        inputRefs.current[Math.min(pasted.length, length - 1)]?.focus();
      }
      return;
    }

    const newChar = text.replace(/[^0-9]/g, '');
    const valueArray = value.padEnd(length, ' ').split('');
    valueArray[index] = newChar || ' ';
    const newValue = valueArray.join('').trim();
    
    onChange(newValue);

    if (newChar && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (value[index] === undefined || value[index] === ' ') {
        // If current box is empty, move back and delete
        if (index > 0) {
          const valueArray = value.padEnd(length, ' ').split('');
          valueArray[index - 1] = ' ';
          onChange(valueArray.join('').trim());
          inputRefs.current[index - 1]?.focus();
        }
      } else {
        // Just delete current
        const valueArray = value.padEnd(length, ' ').split('');
        valueArray[index] = ' ';
        onChange(valueArray.join('').trim());
      }
    }
  };

  const handleFocus = (index: number) => setFocusedIndex(index);
  const handleBlur = () => setFocusedIndex(null);

  const renderInput = (index: number) => {
    const isFocused = focusedIndex === index;
    const isFilled = (value[index] && value[index] !== ' ') ? true : false;
    const hasError = !!error;

    let borderColor = colors.outlineVariant;
    if (hasError) borderColor = colors.error;
    else if (isFocused) borderColor = colors.primary;

    return (
      <View
        key={index}
        style={[
          styles.inputContainer,
          {
            borderColor,
            backgroundColor: isFocused ? `${colors.primary}05` : colors.surfaceContainer,
            borderRadius: radii.md,
            borderWidth: isFocused || hasError || isFilled ? 2 : 1,
          },
        ]}
      >
        <TextInput
          ref={(ref) => { inputRefs.current[index] = ref; }}
          style={[
            styles.input,
            {
              color: colors.text,
              fontFamily: 'Hanken Grotesk',
              fontWeight: '600' as const,
              fontSize: 24,
            },
          ]}
          maxLength={length} // To catch pastes
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          value={value[index] === ' ' ? '' : value[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          onFocus={() => handleFocus(index)}
          onBlur={handleBlur}
          autoFocus={autoFocus && index === 0}
          caretHidden
          testID={`otp-input-${index}`}
          selectTextOnFocus
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        activeOpacity={1} 
        onPress={() => inputRefs.current[Math.min(value.length, length - 1)]?.focus()}
        style={[styles.row, { gap: spacing.sm }]}
      >
        {Array(length).fill(0).map((_, index) => renderInput(index))}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  inputContainer: {
    width: 48,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    padding: 0,
  },
});
