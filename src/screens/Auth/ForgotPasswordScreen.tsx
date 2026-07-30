import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { forgotPasswordSchema, ForgotPasswordFormData } from './schemas';

export const ForgotPasswordScreen = ({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>) => {
  const { colors, spacing } = useTheme();
  const [successMsg, setSuccessMsg] = useState('');

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.forgotPassword(data.email),
    onSuccess: () => {
      setSuccessMsg("If an account exists with this email, we've sent reset instructions.");
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.topBar, { marginBottom: spacing.xl }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h1" color={colors.primary}>Reset Password</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
            Enter your email and we'll send you instructions to reset your password.
          </Typography>
        </View>

        <Card elevationVariant="raised" style={{ padding: spacing.lg }}>
          {successMsg ? (
            <View>
              <Typography variant="bodyLg" color={colors.success} style={{ textAlign: 'center', marginBottom: spacing.lg }}>
                {successMsg}
              </Typography>
              <Button 
                title="Back to Login" 
                onPress={() => navigation.navigate('Login')} 
              />
            </View>
          ) : (
            <View style={styles.form}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address"
                    placeholder="name@example.com"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    error={errors.email?.message}
                  />
                )}
              />

              {mutation.isError && (
                <View style={{ marginBottom: spacing.md }}>
                  <Typography variant="labelSm" color={colors.error} style={{ textAlign: 'center' }}>
                    {(mutation.error as any)?.response?.data?.message || 'An error occurred. Please try again.'}
                  </Typography>
                </View>
              )}

              <Button 
                title="Send Reset Link" 
                onPress={handleSubmit(onSubmit)} 
                isLoading={mutation.isPending}
                style={{ marginTop: spacing.md }}
              />
            </View>
          )}
        </Card>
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

export default ForgotPasswordScreen;
