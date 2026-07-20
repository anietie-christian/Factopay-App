import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { KycSubmitRequest } from '../../api/types';

export const KycSubmitScreen = ({ navigation }: any) => {
  const queryClient = useQueryClient();
  const [documentId, setDocumentId] = useState('doc_mock_123');
  const [selfieId, setSelfieId] = useState('selfie_mock_456');

  const mutation = useMutation({
    mutationFn: (data: KycSubmitRequest) => apiClient.post('/api/v1/kyc/submit', data),
    onSuccess: () => {
      // Invalidate status and go to Status Screen
      queryClient.invalidateQueries({ queryKey: ['kycStatus'] });
      navigation.navigate('KycStatus');
    },
    onError: (error) => {
      console.error('KYC Submit Error', error);
    }
  });

  const onSubmit = () => {
    mutation.mutate({ documentId, selfieId });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Typography variant="h2" color={colors.primary}>Identity Verification</Typography>
          <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
            Please submit your ID and a selfie to unlock all features.
          </Typography>
        </View>

        <View style={styles.form}>
          {/* MOCK UI for capturing documents since actual device APIs aren't required yet */}
          <Input
            label="Document ID (Mocked)"
            value={documentId}
            onChangeText={setDocumentId}
            editable={true}
          />
          <Input
            label="Selfie ID (Mocked)"
            value={selfieId}
            onChangeText={setSelfieId}
            editable={true}
          />
          
          <Button 
            title="Submit Verification" 
            onPress={onSubmit} 
            isLoading={mutation.isPending}
            style={styles.submitButton}
          />
          <Button 
            title="Skip for now" 
            variant="text"
            onPress={() => navigation.navigate('Home')} 
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  container: { flex: 1, padding: spacing.marginMobile, justifyContent: 'center' },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  subtitle: { marginTop: spacing.sm, textAlign: 'center' },
  form: { width: '100%' },
  submitButton: { marginTop: spacing.md, marginBottom: spacing.lg },
});

export default KycSubmitScreen;
