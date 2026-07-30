import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { recipientApi } from '../../api/recipientApi';
import { getFriendlyErrorMessage } from '../../utils/errorMapper';

export const AddRecipientScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'AddRecipient'>) => {
  const { quote, amount } = route.params;
  const { colors, spacing } = useTheme();
  
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const { showToast } = useToast();
  const [accountNumber, setAccountNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!name || !bankName || !accountNumber) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    try {
      setIsSubmitting(true);
      await recipientApi.createRecipient({
        name,
        bankName,
        accountNumber
      });
      // Go back to SelectRecipient to refresh the list
      navigation.goBack();
    } catch (err: any) {
      console.error('Add recipient error', err);
      showToast(getFriendlyErrorMessage(err.message), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Add Recipient</Typography>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <Input
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. John Doe"
        />

        <Input
          label="Bank Name"
          value={bankName}
          onChangeText={setBankName}
          placeholder="e.g. Chase Bank"
        />

        <Input
          label="Account Number"
          value={accountNumber}
          onChangeText={setAccountNumber}
          placeholder="e.g. 1234567890"
          keyboardType="number-pad"
        />
      </View>

      <View style={[styles.footer, { padding: spacing.marginMobile, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
        <Button 
          title="Save Recipient" 
          onPress={handleSave} 
          isLoading={isSubmitting}
          disabled={!name || !bankName || !accountNumber || isSubmitting}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    height: 56, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
  },
  container: { flex: 1 },
  footer: { 
    position: 'absolute',
    bottom: 0, left: 0, right: 0
  },
});
export default AddRecipientScreen;
