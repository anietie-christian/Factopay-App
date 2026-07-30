import React, { useState, useRef } from 'react';
import { 
  View, 
  TextInput, 
  TextInputProps, 
  StyleSheet, 
  Animated,
  TouchableOpacity,
  Modal,
  FlatList,
  SafeAreaView
} from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';

interface PhoneInputProps extends Omit<TextInputProps, 'onChangeText'> {
  label?: string;
  error?: string;
  onChangeFormattedText?: (text: string) => void;
}

const COUNTRIES = [
  { name: 'Ghana', code: '+233', flag: '🇬🇭' },
  { name: 'Nigeria', code: '+234', flag: '🇳🇬' },
  { name: 'Kenya', code: '+254', flag: '🇰🇪' },
  { name: 'South Africa', code: '+27', flag: '🇿🇦' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'Canada', code: '+1', flag: '🇨🇦' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'Germany', code: '+49', flag: '🇩🇪' },
  { name: 'France', code: '+33', flag: '🇫🇷' },
  { name: 'Spain', code: '+34', flag: '🇪🇸' },
  { name: 'Brazil', code: '+55', flag: '🇧🇷' },
  { name: 'Mexico', code: '+52', flag: '🇲🇽' },
  { name: 'China', code: '+86', flag: '🇨🇳' },
  { name: 'Japan', code: '+81', flag: '🇯🇵' },
  { name: 'Egypt', code: '+20', flag: '🇪🇬' },
  { name: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
];

export const PhoneInput: React.FC<PhoneInputProps> = ({ 
  label, 
  error, 
  style, 
  onFocus, 
  onBlur, 
  onChangeFormattedText,
  value,
  ...props 
}) => {
  const { colors, spacing } = useTheme();
  const styles = getStyles(colors, spacing);
  const [isFocused, setIsFocused] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [rawNumber, setRawNumber] = useState('');
  
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = (e: any) => {
    setIsFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onBlur?.(e);
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.outlineVariant, colors.primary]
  });

  const handleTextChange = (text: string) => {
    // Strip anything that is not a number
    let cleanText = text.replace(/\D/g, '');
    
    // If user starts with '0' for local number (e.g. 024...), strip the leading '0'
    // since E.164 doesn't use leading zero after country code.
    if (cleanText.startsWith('0')) {
      cleanText = cleanText.substring(1);
    }
    
    setRawNumber(cleanText);
    
    if (onChangeFormattedText) {
      if (cleanText.length > 0) {
        onChangeFormattedText(`${selectedCountry.code}${cleanText}`);
      } else {
        onChangeFormattedText('');
      }
    }
  };

  const handleCountrySelect = (country: typeof COUNTRIES[0]) => {
    setSelectedCountry(country);
    setModalVisible(false);
    if (rawNumber.length > 0 && onChangeFormattedText) {
      onChangeFormattedText(`${country.code}${rawNumber}`);
    }
  };

  return (
    <View style={styles.container}>
      {label && (
        <Typography 
          variant="labelSm" 
          color={isFocused ? colors.primary : colors.textSecondary} 
          style={styles.label}
        >
          {label}
        </Typography>
      )}
      <Animated.View style={[
        styles.inputContainer, 
        { borderColor: error ? colors.error : borderColor, borderWidth: isFocused ? 2 : 1 },
        style
      ]}>
        
        {/* Country Code Selector */}
        <TouchableOpacity 
          style={styles.countrySelector} 
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Typography variant="bodyLg" color={colors.text}>
            {selectedCountry.flag} {selectedCountry.code}
          </Typography>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TextInput
          style={styles.input}
          placeholderTextColor={colors.outline}
          onFocus={handleFocus}
          onBlur={handleBlur}
          keyboardType="phone-pad"
          value={rawNumber}
          onChangeText={handleTextChange}
          {...props}
        />
      </Animated.View>

      {error && (
        <Typography variant="labelSm" color={colors.error} style={styles.errorText}>
          {error}
        </Typography>
      )}

      {/* Country Selection Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Typography variant="h3" color={colors.text}>
              Select Country
            </Typography>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Typography variant="bodyLg" color={colors.primary}>Cancel</Typography>
            </TouchableOpacity>
          </View>
          <FlatList
            data={COUNTRIES}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.countryItem}
                onPress={() => handleCountrySelect(item)}
              >
                <Typography variant="h2" style={{ marginRight: spacing.md }}>
                  {item.flag}
                </Typography>
                <View style={{ flex: 1 }}>
                  <Typography variant="bodyLg" color={colors.text}>
                    {item.name}
                  </Typography>
                </View>
                <Typography variant="bodyLg" color={colors.textSecondary}>
                  {item.code}
                </Typography>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const getStyles = (colors: any, spacing: any) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    marginBottom: spacing.xs,
  },
  inputContainer: {
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainer,
    flexDirection: 'row',
    alignItems: 'center',
  },
  countrySelector: {
    paddingHorizontal: spacing.md,
    height: '100%',
    justifyContent: 'center',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: colors.outlineVariant,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    paddingHorizontal: spacing.md,
    height: '100%',
  },
  errorText: {
    marginTop: spacing.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
});
