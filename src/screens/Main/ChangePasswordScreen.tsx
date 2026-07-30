import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { PasswordStrength } from '../../components/PasswordStrength';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character'),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
}).refine(data => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ["newPassword"]
});

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export const ChangePasswordScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'ChangePassword'>) => {
  const { colors, spacing } = useTheme();

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) => authApi.changePassword(data.currentPassword, data.newPassword),
    onSuccess: () => {
      Alert.alert('Success', 'Your password has been changed successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to change password. Please check your current password.');
    }
  });

  const { control, handleSubmit, watch, formState: { errors } } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const newPasswordValue = watch('newPassword');

  const onSubmit = (data: ChangePasswordFormData) => {
    mutation.mutate(data);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.topBar, { padding: spacing.marginMobile, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
          <Typography variant="h2" color={colors.text}>Change Password</Typography>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]} keyboardShouldPersistTaps="handled">
          <Card elevationVariant="raised" style={{ padding: spacing.lg, marginBottom: spacing.xl }}>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginBottom: spacing.lg }}>
              Please enter your current password and choose a new one. Your new password must be strong and unique.
            </Typography>

            <View style={{ position: 'relative' }}>
              <Controller control={control} name="currentPassword" render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Current Password"
                  placeholder="••••••••"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  secureTextEntry={!showCurrent}
                  error={errors.currentPassword?.message}
                />
              )} />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowCurrent(!showCurrent)}>
                <MaterialIcons name={showCurrent ? "visibility" : "visibility-off"} size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ position: 'relative' }}>
              <Controller control={control} name="newPassword" render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="New Password"
                  placeholder="••••••••"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  secureTextEntry={!showNew}
                  error={errors.newPassword?.message}
                />
              )} />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowNew(!showNew)}>
                <MaterialIcons name={showNew ? "visibility" : "visibility-off"} size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ marginBottom: spacing.md, marginTop: -spacing.sm }}>
              <PasswordStrength password={newPasswordValue} />
            </View>

            <View style={{ position: 'relative' }}>
              <Controller control={control} name="confirmPassword" render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Confirm New Password"
                  placeholder="••••••••"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  secureTextEntry={!showConfirm}
                  error={errors.confirmPassword?.message}
                />
              )} />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirm(!showConfirm)}>
                <MaterialIcons name={showConfirm ? "visibility" : "visibility-off"} size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Button 
              title="Change Password" 
              onPress={handleSubmit(onSubmit)} 
              isLoading={mutation.isPending}
              style={{ marginTop: spacing.md }}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  container: {
    flexGrow: 1,
  },
  eyeIcon: {
    position: 'absolute',
    right: 0,
    top: 24, // Rough alignment based on typical input height, can adjust if needed
    padding: 12,
    zIndex: 1,
  }
});
