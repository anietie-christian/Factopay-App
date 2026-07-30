import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../api/authApi';
import { AuthSession } from '../../api/types';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const ActiveSessionsScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'ActiveSessions'>) => {
  const { colors, spacing, radii } = useTheme();
  const queryClient = useQueryClient();

  const { data: sessions, isLoading, refetch } = useQuery({
    queryKey: ['activeSessions'],
    queryFn: authApi.listSessions,
  });

  const revokeMutation = useMutation({
    mutationFn: (sessionId: string) => authApi.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to revoke session');
    },
  });

  const revokeAllMutation = useMutation({
    mutationFn: authApi.logoutAll,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      Alert.alert('Success', 'All other sessions have been revoked.');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to revoke sessions');
    },
  });

  const handleRevoke = (sessionId: string) => {
    Alert.alert('Revoke Session', 'Are you sure you want to sign out from this device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Revoke', style: 'destructive', onPress: () => revokeMutation.mutate(sessionId) }
    ]);
  };

  const handleRevokeAll = () => {
    Alert.alert('Sign Out All Other Devices', 'This will sign you out of all other devices currently logged in to your account. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', style: 'destructive', onPress: () => revokeAllMutation.mutate() }
    ]);
  };

  const getDeviceIcon = (userAgent: string | null) => {
    if (!userAgent) return 'devices';
    const ua = userAgent.toLowerCase();
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) return 'phone-iphone';
    if (ua.includes('mac') || ua.includes('windows') || ua.includes('linux')) return 'computer';
    return 'devices';
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString() + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  // Current session is typically the most recent one (first in array), or we can determine it based on token matching if possible.
  // For UI mockup purposes, we'll assume the first one is the current device.
  const currentSessionId = sessions && sessions.length > 0 ? sessions[0].id : null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { padding: spacing.marginMobile, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
          <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Active Sessions</Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.marginMobile }]}>
        {!sessions || sessions.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
            <MaterialIcons name="devices-other" size={64} color={colors.textSecondary} style={{ opacity: 0.5, marginBottom: spacing.md }} />
            <Typography variant="h3" color={colors.text}>No active sessions</Typography>
            <Typography variant="bodyMd" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.xs }}>
              You don't have any active sessions on other devices.
            </Typography>
          </View>
        ) : (
          sessions.map((session) => (
            <Card key={session.id} elevationVariant="flat" style={{ padding: spacing.md, marginBottom: spacing.md, flexDirection: 'row', alignItems: 'center', borderColor: colors.outline, borderWidth: 1 }}>
              <View style={[styles.iconBox, { backgroundColor: `${colors.primary}1A`, borderRadius: radii.full }]}>
                <MaterialIcons name={getDeviceIcon(session.userAgent) as any} size={28} color={colors.primary} />
              </View>
              
              <View style={styles.detailsBox}>
                <Typography variant="bodyLg" color={colors.text} numberOfLines={1}>
                  {session.userAgent ? session.userAgent.split(' ')[0] : 'Unknown Device'}
                </Typography>
                <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  IP: {session.ipAddress}
                </Typography>
                <Typography variant="bodyMd" color={colors.textSecondary}>
                  Created: {formatDate(session.createdAt)}
                </Typography>
                {session.id === currentSessionId && (
                  <View style={[styles.badge, { backgroundColor: colors.success + '20', borderRadius: radii.sm }]}>
                    <Typography variant="labelSm" color={colors.success}>This device</Typography>
                  </View>
                )}
              </View>

              {session.id !== currentSessionId && (
                <TouchableOpacity style={{ padding: spacing.xs }} onPress={() => handleRevoke(session.id)}>
                  <Typography variant="labelSm" color={colors.error}>Revoke</Typography>
                </TouchableOpacity>
              )}
            </Card>
          ))
        )}

        {sessions && sessions.length > 1 && (
          <Button 
            title="Revoke All Other Sessions" 
            variant="outline" 
            style={{ marginTop: spacing.xl, borderColor: colors.error }}
            onPress={handleRevokeAll}
            isLoading={revokeAllMutation.isPending}
          />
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
  iconBox: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailsBox: {
    flex: 1,
    alignItems: 'flex-start',
  },
  badge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  }
});
