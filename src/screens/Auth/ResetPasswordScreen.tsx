import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { PasswordStrength } from '../../components/PasswordStrength';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { resetPasswordSchema, ResetPasswordFormData } from './schemas';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

const ResetPasswordScreen = ({ route, navigation }: NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>) => {
  const { token } = route.params || { token: '' };
  const { colors, spacing } = useTheme();
  const [successMsg, setSuccessMsg] = useState('');

  const { control, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: ResetPasswordFormData) => authApi.resetPassword(token, data.newPassword),
    onSuccess: () => {
      setSuccessMsg("Your password has been successfully reset. You can now login.");
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.topBar, { marginBottom: spacing.xl }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h1" color={colors.primary}>Create New Password</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
            Please enter your new password below.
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
                name="newPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <Input
                      label="New Password"
                      placeholder="••••••••"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      secureTextEntry
                      error={errors.newPassword?.message}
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

              {mutation.isError && (
                <View style={{ marginBottom: spacing.md }}>
                  <Typography variant="labelSm" color={colors.error} style={{ textAlign: 'center' }}>
                    {(mutation.error as any)?.response?.data?.message || 'Failed to reset password. Please try again.'}
                  </Typography>
                </View>
              )}

              <Button 
                title="Reset Password" 
                onPress={handleSubmit(onSubmit)} 
                isLoading={mutation.isPending}
                style={{ marginTop: spacing.md }}
              />
            </View>
          )}
        </Card>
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
});

export default ResetPasswordScreen;
