import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, RegisterFormData } from './schemas';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { AuthTokens } from '../../api/types';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const RegisterScreen = ({ navigation }: any) => {
  const loginAction = useAuthStore((state) => state.login);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterFormData) => apiClient.post<AuthTokens>('/api/v1/auth/register', data),
    onSuccess: (response) => {
      const { accessToken, refreshToken } = response.data;
      loginAction(accessToken, refreshToken);
    },
    onError: (error: any) => {
      console.error('Register Error', error.response?.data || error.message);
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Typography variant="h1" color={colors.primary}>Create Account</Typography>
          <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtitle}>
            Join FactoPay today
          </Typography>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="First Name"
                placeholder="John"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.firstName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Last Name"
                placeholder="Doe"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.lastName?.message}
              />
            )}
          />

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
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone Number"
                placeholder="+1234567890"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                keyboardType="phone-pad"
                error={errors.phone?.message}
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
              {(mutation.error as any)?.response?.data?.message || 'Registration failed. Please try again.'}
            </Typography>
          )}

          <Button 
            title="Register" 
            onPress={handleSubmit(onSubmit)} 
            isLoading={mutation.isPending}
            style={styles.registerButton}
          />

          <Button 
            title="Already have an account?" 
            variant="text"
            onPress={() => navigation.goBack()} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  container: { flexGrow: 1, padding: spacing.marginMobile, justifyContent: 'center' },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  subtitle: { marginTop: spacing.sm },
  form: { width: '100%' },
  registerButton: { marginTop: spacing.md, marginBottom: spacing.lg },
  serverError: { marginBottom: spacing.md, textAlign: 'center' },
});

export default RegisterScreen;
