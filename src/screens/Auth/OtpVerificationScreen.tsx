import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { OtpInput } from '../../components/OtpInput';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { useAuthStore } from '../../store/authStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { MaterialIcons } from '@expo/vector-icons';
import { useToast } from '../../context/ToastContext';

const OtpVerificationScreen = ({ route, navigation }: NativeStackScreenProps<AuthStackParamList, 'OtpVerification'>) => {
  const { userId, email } = route.params;
  const { colors, spacing } = useTheme();
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [countdown, setCountdown] = useState(0);
  const { showToast } = useToast();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Mutation to verify the OTP code
  const verifyMutation = useMutation({
    mutationFn: async (otpCode: string) => {
      // 1. Verify OTP
      await authApi.verifyOtp(userId, otpCode, 'EMAIL');
      return true;
    },
    onSuccess: () => {
      navigation.navigate('Login');
    },
    onError: (error: any) => {
      setErrorMsg(error.response?.data?.message || 'Verification failed. Please check your code.');
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      await authApi.generateOtp(userId, 'EMAIL');
    },
    onSuccess: () => {
      setCountdown(60);
      showToast('A new code has been sent to your email', 'success');
    },
    onError: (error: any) => {
      showToast(error.response?.data?.message || 'Failed to resend code', 'error');
    }
  });

  const onSubmit = () => {
    if (code.length !== 6) {
      setErrorMsg('Code must be exactly 6 digits.');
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
          <Typography variant="h1" color={colors.primary}>Verify Your Email</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
            We've sent a 6-digit code to {email}.
          </Typography>
        </View>

        <View style={styles.form}>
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

          <Button 
            title="Verify & Login" 
            onPress={onSubmit} 
            isLoading={verifyMutation.isPending}
            style={{ marginTop: spacing.md, marginBottom: spacing.xl }}
          />

          <View style={{ alignItems: 'center' }}>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
              Didn't receive the code?
            </Typography>
            
            <Button
              title={countdown > 0 ? `Resend in ${countdown}s` : "Resend Code"}
              variant="outline"
              disabled={countdown > 0}
              isLoading={resendMutation.isPending}
              onPress={() => resendMutation.mutate()}
              style={{ width: '100%', marginBottom: spacing.xl }}
            />

            <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.sm }}>
              <Typography variant="bodyMd" color={colors.primary} style={{ fontWeight: '600' }}>
                Wrong email?
              </Typography>
            </TouchableOpacity>
          </View>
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

export default OtpVerificationScreen;
