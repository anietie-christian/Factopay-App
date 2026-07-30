import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { TabParamList, MainStackParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'ProfileTab'>,
  NativeStackScreenProps<MainStackParamList>
>;
import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Typography } from '../../components/Typography';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';

const ProfileScreen = ({ navigation }: Props) => {
  const { colors, spacing, radii } = useTheme();
  const logout = useAuthStore((state) => state.logout);

  const { data: user, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: userApi.getProfile,
  });

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => logout() }
    ]);
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase();
    if (user?.email) return user.email.substring(0, 2).toUpperCase();
    return 'JD';
  };

  const displayName = user?.profile?.firstName 
    ? `${user.profile.firstName} ${user.profile.lastName}`
    : 'User Profile';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <View style={{ width: 24 }} />
        <Typography variant="h2" color={colors.text}>Profile</Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={{ alignItems: 'center', marginVertical: spacing.lg }}>
          <View style={[styles.avatar, { backgroundColor: colors.primary, borderRadius: radii.full, width: 80, height: 80, justifyContent: 'center', alignItems: 'center' }]}>
            <Typography variant="h2" color={colors.onPrimary}>
              {getInitials(user?.profile?.firstName, user?.profile?.lastName)}
            </Typography>
          </View>
          <Typography variant="h2" color={colors.text} style={{ marginTop: spacing.md }}>
            {isLoading ? 'Loading...' : displayName}
          </Typography>
          <Typography variant="bodyMd" color={colors.textSecondary}>
            {user?.email || 'Loading...'}
          </Typography>
        </View>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm }]} onPress={() => navigation.navigate('EditProfile')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="person-outline" size={24} color={colors.primary} />
            <Typography variant="bodyLg" color={colors.text} style={{ marginLeft: spacing.md }}>Personal Details</Typography>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm }]} onPress={() => navigation.navigate('ActiveSessions')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialIcons name="devices" size={24} color={colors.primary} />
            <Typography variant="bodyLg" color={colors.text} style={{ marginLeft: spacing.md }}>Active Sessions</Typography>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm }]} onPress={() => navigation.navigate('ChangePassword')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialIcons name="lock-outline" size={24} color={colors.primary} />
            <Typography variant="bodyLg" color={colors.text} style={{ marginLeft: spacing.md }}>Change Password</Typography>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm }]} onPress={() => navigation.navigate('MfaSetup')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialIcons name="security" size={24} color={colors.primary} />
            <Typography variant="bodyLg" color={colors.text} style={{ marginLeft: spacing.md }}>Two-Factor Auth</Typography>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm }]} onPress={() => navigation.navigate('Settings')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="settings-outline" size={24} color={colors.primary} />
            <Typography variant="bodyLg" color={colors.text} style={{ marginLeft: spacing.md }}>Settings</Typography>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surfaceContainer, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.xl }]} onPress={handleLogout}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="log-out-outline" size={24} color={colors.error} />
            <Typography variant="bodyLg" color={colors.error} style={{ marginLeft: spacing.md }}>Log Out</Typography>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    height: 56, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
  },
  container: { flex: 1 },
  avatar: { },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
  }
});

export default ProfileScreen;
