import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export const MfaSetupScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'MfaSetup'>) => {
  const { colors, spacing, radii } = useTheme();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<'initial' | 'setup' | 'backupCodes' | 'disable'>('initial');
  const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState('');

  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: userApi.getProfile,
  });

  const setupMutation = useMutation({
    mutationFn: userApi.setupMfa,
    onSuccess: (data) => {
      setSetupData(data);
      setStep('setup');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to start MFA setup');
    },
  });

  const enableMutation = useMutation({
    mutationFn: () => userApi.enableMfa(code),
    onSuccess: (data) => {
      setBackupCodes(data.backupCodes);
      setStep('backupCodes');
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Invalid code');
    },
  });

  const disableMutation = useMutation({
    mutationFn: () => userApi.disableMfa(code),
    onSuccess: () => {
      Alert.alert('Success', 'Two-Factor Authentication has been disabled.');
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      navigation.goBack();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Invalid code');
    },
  });

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  const copyAllBackupCodes = async () => {
    await Clipboard.setStringAsync(backupCodes.join('\\n'));
    Alert.alert('Copied', 'All backup codes copied to clipboard');
  };

  if (isUserLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const isMfaEnabled = user?.isMfaEnabled;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { padding: spacing.marginMobile, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
          <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Two-Factor Auth</Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]} keyboardShouldPersistTaps="handled">
        
        {step === 'initial' && !isMfaEnabled && (
          <Card elevationVariant="raised" style={{ padding: spacing.lg, alignItems: 'center' }}>
            <View style={[styles.iconWrapper, { backgroundColor: `${colors.primary}1A`, borderRadius: radii.full, marginBottom: spacing.lg }]}>
              <MaterialIcons name="security" size={48} color={colors.primary} />
            </View>
            <Typography variant="h2" color={colors.text} style={{ textAlign: 'center', marginBottom: spacing.sm }}>
              Protect Your Account
            </Typography>
            <Typography variant="bodyLg" color={colors.textSecondary} style={{ textAlign: 'center', marginBottom: spacing.xl }}>
              Add an extra layer of security to your account. We'll ask for a code from your Authenticator app (like Google Authenticator or Authy) when you log in.
            </Typography>
            
            <Button 
              title="Enable 2FA" 
              onPress={() => setupMutation.mutate()} 
              isLoading={setupMutation.isPending}
              style={{ width: '100%' }}
            />
          </Card>
        )}

        {step === 'initial' && isMfaEnabled && (
          <Card elevationVariant="raised" style={{ padding: spacing.lg, alignItems: 'center' }}>
            <View style={[styles.iconWrapper, { backgroundColor: `${colors.success}1A`, borderRadius: radii.full, marginBottom: spacing.lg }]}>
              <MaterialIcons name="verified-user" size={48} color={colors.success} />
            </View>
            <Typography variant="h2" color={colors.text} style={{ textAlign: 'center', marginBottom: spacing.sm }}>
              2FA is Active
            </Typography>
            <Typography variant="bodyLg" color={colors.textSecondary} style={{ textAlign: 'center', marginBottom: spacing.xl }}>
              Your account is currently protected with Two-Factor Authentication.
            </Typography>
            
            <Button 
              title="Disable 2FA" 
              variant="outline"
              style={{ width: '100%', borderColor: colors.error }}
              
              onPress={() => setStep('disable')} 
            />
          </Card>
        )}

        {step === 'setup' && setupData && (
          <Card elevationVariant="raised" style={{ padding: spacing.lg }}>
            <Typography variant="h3" color={colors.text} style={{ marginBottom: spacing.sm }}>
              1. Add to Authenticator
            </Typography>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginBottom: spacing.md }}>
              Copy the secret key below and paste it into your Authenticator app (Google Authenticator, Authy, etc.).
            </Typography>

            <TouchableOpacity 
              style={[styles.secretBox, { backgroundColor: colors.surfaceContainer, borderRadius: radii.md, borderColor: colors.border }]}
              onPress={() => copyToClipboard(setupData.secret, 'Secret Key')}
            >
              <Typography variant="h3" color={colors.text} style={{ letterSpacing: 2, textAlign: 'center' }}>
                {setupData.secret}
              </Typography>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }}>
                <MaterialIcons name="content-copy" size={16} color={colors.primary} />
                <Typography variant="labelSm" color={colors.primary} style={{ marginLeft: 4 }}>Tap to copy</Typography>
              </View>
            </TouchableOpacity>

            <Typography variant="h3" color={colors.text} style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
              2. Verify Code
            </Typography>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginBottom: spacing.md }}>
              Enter the 6-digit code generated by your app to verify setup.
            </Typography>
            
            <Input
              label="Verification Code"
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />

            <Button 
              title="Verify & Enable" 
              onPress={() => enableMutation.mutate()} 
              isLoading={enableMutation.isPending}
              disabled={code.length < 6}
              style={{ marginTop: spacing.lg }}
            />
          </Card>
        )}

        {step === 'backupCodes' && (
          <Card elevationVariant="raised" style={{ padding: spacing.lg }}>
            <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
              <View style={[styles.iconWrapperSmall, { backgroundColor: `${colors.success}1A`, borderRadius: radii.full, marginBottom: spacing.sm }]}>
                <MaterialIcons name="check" size={32} color={colors.success} />
              </View>
              <Typography variant="h3" color={colors.text}>2FA Enabled Successfully!</Typography>
            </View>
            
            <Typography variant="bodyMd" color={colors.error} style={{ marginBottom: spacing.md, textAlign: 'center' }}>
              Save these backup codes in a secure place. They are the ONLY way to access your account if you lose your device.
            </Typography>

            <View style={[styles.backupCodesContainer, { backgroundColor: colors.surfaceContainer, borderRadius: radii.md, borderColor: colors.border }]}>
              {backupCodes.map((c, i) => (
                <Typography key={i} variant="bodyLg" color={colors.text} style={styles.backupCodeText}>
                  {c}
                </Typography>
              ))}
            </View>

            <Button 
              title="Copy All Codes" 
              variant="outline"
              onPress={copyAllBackupCodes} 
              style={{ marginVertical: spacing.md }}
            />

            <Button 
              title="I've Saved Them, Done" 
              onPress={() => navigation.goBack()} 
            />
          </Card>
        )}

        {step === 'disable' && (
          <Card elevationVariant="raised" style={{ padding: spacing.lg }}>
            <Typography variant="h3" color={colors.text} style={{ marginBottom: spacing.sm }}>
              Disable 2FA
            </Typography>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginBottom: spacing.lg }}>
              Please enter a code from your authenticator app to confirm you want to disable Two-Factor Authentication.
            </Typography>

            <Input
              label="Verification Code"
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />

            <Button 
              title="Confirm Disable" 
              onPress={() => disableMutation.mutate()} 
              isLoading={disableMutation.isPending}
              disabled={code.length < 6}
              style={{ marginTop: spacing.md, backgroundColor: colors.error }}
            />
            
            <Button 
              title="Cancel" 
              variant="outline"
              onPress={() => {
                setStep('initial');
                setCode('');
              }} 
              style={{ marginTop: spacing.sm }}
            />
          </Card>
        )}
      </ScrollView>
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
  iconWrapper: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperSmall: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secretBox: {
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
  },
  backupCodesContainer: {
    padding: 16,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  backupCodeText: {
    width: '45%',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  }
});
