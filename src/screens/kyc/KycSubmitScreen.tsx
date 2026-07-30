import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { KycSubmitRequest } from '../../api/types';

export const KycSubmitScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'KycSubmit'>) => {
  const { colors, spacing } = useTheme();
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
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h2" color={colors.primary}>Identity Verification</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={[styles.subtitle, { marginTop: spacing.sm }]}>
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
            style={{ marginTop: spacing.md, marginBottom: spacing.lg }}
          />
          <Button 
            title="Skip for now" 
            variant="outline"
            onPress={() => navigation.navigate('Tabs')} 
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, justifyContent: 'center' },
  header: { alignItems: 'center' },
  subtitle: { textAlign: 'center' },
  form: { width: '100%' },
});

export default KycSubmitScreen;
