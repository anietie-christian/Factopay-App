import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from './schemas';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { AuthTokens } from '../../api/types';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const LoginScreen = ({ navigation }: any) => {
  const loginAction = useAuthStore((state) => state.login);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: LoginFormData) => apiClient.post<AuthTokens>('/api/v1/auth/login', data),
    onSuccess: (response) => {
      const { accessToken, refreshToken } = response.data;
      loginAction(accessToken, refreshToken);
    },
    onError: (error: any) => {
      console.error('Login Error', error.response?.data || error.message);
    },
  });

  const onSubmit = (data: LoginFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Typography variant="h1" color={colors.primary}>FactoPay</Typography>
          <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
            Welcome back, please sign in.
          </Typography>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email Address"
                placeholder="john@example.com"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="••••••••"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
                error={errors.password?.message}
              />
            )}
          />

          {mutation.isError && (
            <Typography variant="labelSm" color={colors.error} style={styles.serverError}>
              {(mutation.error as any)?.response?.data?.message || 'Login failed. Please try again.'}
            </Typography>
          )}

          <Button 
            title="Sign In" 
            onPress={handleSubmit(onSubmit)} 
            isLoading={mutation.isPending}
            style={styles.loginButton}
          />

          <Button 
            title="Create an account" 
            variant="text"
            onPress={() => navigation.navigate('Register')} 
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
  subtitle: { marginTop: spacing.sm },
  form: { width: '100%' },
  loginButton: { marginTop: spacing.md, marginBottom: spacing.lg },
  serverError: { marginBottom: spacing.md, textAlign: 'center' },
});

export default LoginScreen;
