import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, Modal, FlatList, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi, UserProfile } from '../../api/userApi';
import { Typography } from '../../components/Typography';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dateOfBirth: z.string().optional().nullable(),
  nationality: z.string().optional().nullable(),
  countryOfResidence: z.string().optional().nullable(),
  addressLine1: z.string().optional().nullable(),
  addressLine2: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  preferredCurrency: z.string(),
  preferredLanguage: z.string(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF'];
const LANGUAGES = [{ code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' }, { code: 'fr', name: 'French' }, { code: 'de', name: 'German' }];

export const EditProfileScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'EditProfile'>) => {
  const { colors, spacing, radii } = useTheme();
  const queryClient = useQueryClient();

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'currency' | 'language' | null>(null);

  const { data: user, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: userApi.getProfile,
  });

  const mutation = useMutation({
    mutationFn: (data: Partial<UserProfile>) => userApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      Alert.alert('Success', 'Profile updated successfully', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    },
  });

  const { control, handleSubmit, reset, setValue, formState: { errors, dirtyFields } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      nationality: '',
      countryOfResidence: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      postalCode: '',
      preferredCurrency: 'EUR',
      preferredLanguage: 'en',
    }
  });

  useEffect(() => {
    if (user?.profile) {
      reset({
        firstName: user.profile.firstName || '',
        lastName: user.profile.lastName || '',
        dateOfBirth: user.profile.dateOfBirth ? user.profile.dateOfBirth.split('T')[0] : '',
        nationality: user.profile.nationality || '',
        countryOfResidence: user.profile.countryOfResidence || '',
        addressLine1: user.profile.addressLine1 || '',
        addressLine2: user.profile.addressLine2 || '',
        city: user.profile.city || '',
        postalCode: user.profile.postalCode || '',
        preferredCurrency: user.profile.preferredCurrency || 'EUR',
        preferredLanguage: user.profile.preferredLanguage || 'en',
      });
    } else if (user) {
      reset({
        firstName: '',
        lastName: '',
        preferredCurrency: 'EUR',
        preferredLanguage: 'en',
      });
    }
  }, [user, reset]);

  const onSubmit = (data: ProfileFormData) => {
    // Only send dirty fields
    const changedFields: Partial<UserProfile> = {};
    (Object.keys(dirtyFields) as Array<keyof ProfileFormData>).forEach(key => {
      (changedFields as any)[key] = data[key];
    });

    if (Object.keys(changedFields).length === 0) {
      navigation.goBack();
      return;
    }

    mutation.mutate(changedFields);
  };

  const openSelectionModal = (type: 'currency' | 'language') => {
    setModalType(type);
    setModalVisible(true);
  };

  const handleSelect = (value: string) => {
    if (modalType === 'currency') setValue('preferredCurrency', value, { shouldDirty: true });
    if (modalType === 'language') setValue('preferredLanguage', value, { shouldDirty: true });
    setModalVisible(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Typography variant="bodyLg" color={colors.textSecondary}>Loading profile...</Typography>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.topBar, { padding: spacing.marginMobile, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
          <Typography variant="h2" color={colors.text}>Edit Profile</Typography>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]} keyboardShouldPersistTaps="handled">
          <Card elevationVariant="raised" style={{ padding: spacing.lg, marginBottom: spacing.xl }}>
            
            <Controller control={control} name="firstName" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="First Name" placeholder="First Name" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.firstName?.message} />
            )} />

            <Controller control={control} name="lastName" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Last Name" placeholder="Last Name" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.lastName?.message} />
            )} />

            <Controller control={control} name="dateOfBirth" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Date of Birth (YYYY-MM-DD)" placeholder="1990-01-01" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.dateOfBirth?.message} />
            )} />

            <Controller control={control} name="nationality" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Nationality (e.g. USA)" placeholder="USA" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.nationality?.message} />
            )} />

            <Controller control={control} name="countryOfResidence" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Country of Residence" placeholder="USA" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.countryOfResidence?.message} />
            )} />

            <Controller control={control} name="addressLine1" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Address Line 1" placeholder="123 Main St" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.addressLine1?.message} />
            )} />

            <Controller control={control} name="addressLine2" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Address Line 2 (Optional)" placeholder="Apt 4B" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.addressLine2?.message} />
            )} />

            <Controller control={control} name="city" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="City" placeholder="New York" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.city?.message} />
            )} />

            <Controller control={control} name="postalCode" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Postal Code" placeholder="10001" onBlur={onBlur} onChangeText={onChange} value={value || ''} error={errors.postalCode?.message} />
            )} />

            <View style={{ marginBottom: spacing.md }}>
              <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>Preferred Currency</Typography>
              <TouchableOpacity style={[styles.selector, { borderColor: colors.outline, borderRadius: radii.sm }]} onPress={() => openSelectionModal('currency')}>
                <Controller control={control} name="preferredCurrency" render={({ field: { value } }) => (
                  <Typography variant="bodyMd" color={colors.text}>{value || 'Select Currency'}</Typography>
                )} />
                <MaterialIcons name="arrow-drop-down" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ marginBottom: spacing.xl }}>
              <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>Preferred Language</Typography>
              <TouchableOpacity style={[styles.selector, { borderColor: colors.outline, borderRadius: radii.sm }]} onPress={() => openSelectionModal('language')}>
                <Controller control={control} name="preferredLanguage" render={({ field: { value } }) => (
                  <Typography variant="bodyMd" color={colors.text}>{LANGUAGES.find(l => l.code === value)?.name || 'Select Language'}</Typography>
                )} />
                <MaterialIcons name="arrow-drop-down" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Button title="Save Changes" onPress={handleSubmit(onSubmit)} isLoading={mutation.isPending} />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, padding: spacing.lg }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
              <Typography variant="h3" color={colors.text}>{modalType === 'currency' ? 'Select Currency' : 'Select Language'}</Typography>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={modalType === 'currency' ? CURRENCIES : LANGUAGES}
              keyExtractor={(item) => typeof item === 'string' ? item : item.code}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={[styles.modalItem, { borderBottomColor: colors.outline }]} 
                  onPress={() => handleSelect(typeof item === 'string' ? item : item.code)}
                >
                  <Typography variant="bodyLg" color={colors.text}>
                    {typeof item === 'string' ? item : item.name}
                  </Typography>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '50%',
  },
  modalItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
  }
});
