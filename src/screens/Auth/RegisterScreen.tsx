import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, RegisterFormData } from './schemas';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { PhoneInput } from '../../components/PhoneInput';
import { Button } from '../../components/Button';
import { PasswordStrength } from '../../components/PasswordStrength';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

const RegisterScreen = ({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Register'>) => {
  const { colors, spacing } = useTheme();

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: RegisterFormData) => {
      const registerData = {
        email: data.email,
        phone: data.phoneNumber,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName
      };
      const registerRes = await authApi.register(registerData);
      const userId = registerRes.userId;
      
      // Automatically generate the OTP email
      await authApi.generateOtp(userId, 'EMAIL');
      
      return { userId, email: data.email };
    },
    onSuccess: (data) => {
      navigation.navigate('OtpVerification', { 
        userId: data.userId, 
        email: data.email
      });
    },
    onError: (error: any) => {
      console.error('Register Error', error.response?.data || error.message);
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.topBar, { marginBottom: spacing.lg }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h1" color={colors.primary}>Create Account</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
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
                placeholder="Alexander"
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
                placeholder="Wright"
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
                placeholder="alexander@email.com"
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
            name="phoneNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <PhoneInput
                label="Phone Number"
                placeholder="555 000 0000"
                onBlur={onBlur}
                onChangeFormattedText={onChange}
                value={value}
                error={errors.phoneNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View>
                <Input
                  label="Password"
                  placeholder="••••••••"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  secureTextEntry
                  error={errors.password?.message}
                />
                <PasswordStrength password={value} />
              </View>
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm Password"
                placeholder="••••••••"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="acceptedTerms"
            render={({ field: { onChange, value } }) => (
              <View style={styles.checkboxContainer}>
                <TouchableOpacity 
                  style={styles.checkboxRow} 
                  onPress={() => onChange(!value)}
                  activeOpacity={0.7}
                >
                  <MaterialIcons 
                    name={value ? "check-box" : "check-box-outline-blank"} 
                    size={24} 
                    color={value ? colors.primary : colors.textSecondary} 
                  />
                  <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginLeft: spacing.sm, flex: 1 }}>
                    I agree to the{' '}
                    <Typography 
                      variant="bodyMd" 
                      color={colors.primary} 
                      style={styles.linkText}
                      onPress={() => Linking.openURL('https://factopay.com/terms')}
                    >
                      Terms of Service
                    </Typography>
                    {' '}and{' '}
                    <Typography 
                      variant="bodyMd" 
                      color={colors.primary} 
                      style={styles.linkText}
                      onPress={() => Linking.openURL('https://factopay.com/privacy')}
                    >
                      Privacy Policy
                    </Typography>
                  </Typography>
                </TouchableOpacity>
                {errors.acceptedTerms && (
                  <Typography variant="labelSm" color={colors.error} style={{ marginTop: spacing.xs, marginLeft: 24 + spacing.sm }}>
                    {errors.acceptedTerms.message}
                  </Typography>
                )}
              </View>
            )}
          />

          {mutation.isError && (
            <Typography variant="labelSm" color={colors.error} style={[styles.serverError, { marginBottom: spacing.md }]}>
              {(mutation.error as any)?.response?.data?.message || 'Registration failed. Please try again.'}
            </Typography>
          )}

          <Button 
            title="Register" 
            onPress={handleSubmit(onSubmit)} 
            isLoading={mutation.isPending}
            style={{ marginTop: spacing.md, marginBottom: spacing.lg }}
          />

          <Button 
            title="Already have an account?" 
            variant="outline"
            onPress={() => navigation.goBack()} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center' },
  topBar: { width: '100%', alignItems: 'flex-start' },
  header: { alignItems: 'center' },
  form: { width: '100%' },
  serverError: { textAlign: 'center' },
  checkboxContainer: {
    marginBottom: 16,
    marginTop: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    textDecorationLine: 'underline',
  },
});

export default RegisterScreen;
