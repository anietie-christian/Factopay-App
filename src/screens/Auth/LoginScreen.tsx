import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Animated, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from './schemas';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import { LoginResponse } from '../../api/types';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

const LoginScreen = ({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Login'>) => {
  const loginAction = useAuthStore((state) => state.login);
  const { colors, spacing, radii } = useTheme();

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const fadeAnim1 = useRef(new Animated.Value(0)).current;
  const fadeAnim2 = useRef(new Animated.Value(0)).current;
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      setCountdown(null);
      mutation.reset();
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(fadeAnim1, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(fadeAnim2, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim1, fadeAnim2]);

  const mutation = useMutation({
    mutationFn: (data: LoginFormData) => authApi.login(data),
    onSuccess: (data: LoginResponse, variables) => {
      if (data.mfaRequired && data.mfaToken) {
        navigation.navigate('MfaVerification', { 
          mfaToken: data.mfaToken, 
          email: variables.email 
        });
      } else {
        loginAction(data.accessToken, data.refreshToken);
      }
    },
    onError: (error: any) => {
      console.error('Login Error', error.response?.data || error.message);
      if (error.retryAfter) {
        setCountdown(error.retryAfter);
      }
    },
  });

  const onSubmit = (data: LoginFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]} keyboardShouldPersistTaps="handled">
          
          <View style={[styles.topBar, { marginBottom: spacing.xl }]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
              <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <Animated.View style={[styles.header, { marginBottom: spacing.xl, opacity: fadeAnim1, transform: [{ translateY: fadeAnim1.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
            <View style={[styles.iconWrapper, { backgroundColor: `${colors.primary}1A`, borderRadius: radii.full, marginBottom: spacing.md }]}>
              <MaterialIcons name="lock-outline" size={32} color={colors.primary} />
            </View>
            <Typography variant="h1" color={colors.text}>Welcome Back</Typography>
            <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
              Sign in to continue to FactoPay
            </Typography>
          </Animated.View>

          <Animated.View style={[{ opacity: fadeAnim2, transform: [{ translateY: fadeAnim2.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
            <Card elevationVariant="raised" style={{ padding: spacing.lg }}>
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

              <View style={[styles.forgotPasswordRow, { marginBottom: spacing.lg }]}>
                <Button 
                  title="Forgot Password?" 
                  variant="outline" 
                  style={styles.forgotPasswordBtn}
                  onPress={() => navigation.navigate('ForgotPassword')}
                />
              </View>

              {mutation.isError && (
                <View style={{ marginBottom: spacing.md }}>
                  <Typography variant="labelSm" color={colors.error} style={styles.serverError}>
                    {countdown !== null && countdown > 0
                      ? `Too many attempts. Please try again in ${countdown} seconds.`
                      : (mutation.error as any)?.response?.data?.message || 'Login failed. Please try again.'}
                  </Typography>
                </View>
              )}

              <Button 
                title="Sign In" 
                onPress={handleSubmit(onSubmit)} 
                isLoading={mutation.isPending}
                disabled={countdown !== null && countdown > 0}
                style={{ marginBottom: spacing.xl }}
              />

              <View style={styles.footerRow}>
                <Typography variant="bodyMd" color={colors.textSecondary}>
                  New to FactoPay?
                </Typography>
                <Button 
                  title="Create an account" 
                  variant="outline"
                  style={{ marginLeft: spacing.xs, borderWidth: 0, paddingHorizontal: 0 }}
                  onPress={() => navigation.navigate('Register')} 
                />
              </View>
            </Card>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { 
    flexGrow: 1, 
    justifyContent: 'center' 
  },
  topBar: {
    width: '100%',
    alignItems: 'flex-start',
  },
  header: { 
    alignItems: 'center' 
  },
  iconWrapper: {
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotPasswordRow: {
    alignItems: 'flex-end',
  },
  forgotPasswordBtn: {
    paddingHorizontal: 0,
    height: 30,
    borderWidth: 0,
  },
  serverError: { 
    textAlign: 'center' 
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LoginScreen;
