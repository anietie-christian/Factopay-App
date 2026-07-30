import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { OtpInput } from '../../components/OtpInput';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

const MfaVerificationScreen = ({ route, navigation }: NativeStackScreenProps<AuthStackParamList, 'MfaVerification'>) => {
  const { mfaToken, email } = route.params;
  const { colors, spacing } = useTheme();
  const loginAction = useAuthStore((state) => state.login);

  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);

  const verifyMutation = useMutation({
    mutationFn: async (mfaCode: string) => {
      const response = await authApi.verifyMfa(mfaToken, mfaCode);
      return response;
    },
    onSuccess: (data) => {
      loginAction(data.accessToken, data.refreshToken);
    },
    onError: (error: any) => {
      setErrorMsg(error.response?.data?.message || 'Verification failed. Please check your code.');
    },
  });

  const onSubmit = () => {
    if (!useBackupCode && code.length !== 6) {
      setErrorMsg('Code must be exactly 6 digits.');
      return;
    }
    if (useBackupCode && code.length === 0) {
      setErrorMsg('Please enter a backup code.');
      return;
    }
    setErrorMsg('');
    verifyMutation.mutate(code);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.topBar, { marginBottom: spacing.xl }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h1" color={colors.primary}>Two-Factor Auth</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
            {useBackupCode 
              ? 'Enter one of your backup recovery codes.' 
              : `Enter the 6-digit code from your authenticator app for ${email}.`}
          </Typography>
        </View>

        <View style={styles.form}>
          {useBackupCode ? (
            <Input
              label="Backup Code"
              placeholder="e.g. 1a2b3c4d"
              value={code}
              onChangeText={setCode}
              autoCapitalize="none"
              error={errorMsg}
            />
          ) : (
            <>
              <OtpInput
                value={code}
                onChange={setCode}
                error={errorMsg}
                autoFocus
              />
              {errorMsg ? (
                <Typography variant="labelSm" color={colors.error} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
                  {errorMsg}
                </Typography>
              ) : null}
            </>
          )}

          <Button 
            title="Verify" 
            onPress={onSubmit} 
            isLoading={verifyMutation.isPending}
            style={{ marginTop: spacing.md, marginBottom: spacing.lg }}
          />

          <Button 
            title={useBackupCode ? "Use Authenticator App" : "Use Backup Code"} 
            variant="outline"
            onPress={() => {
              setUseBackupCode(!useBackupCode);
              setCode('');
              setErrorMsg('');
            }} 
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, justifyContent: 'center' },
  topBar: { width: '100%', alignItems: 'flex-start' },
  header: { alignItems: 'center' },
  form: { width: '100%' },
});

export default MfaVerificationScreen;
