import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../theme/theme';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';

const NotificationsScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'Notifications'>) => {
  const { colors, spacing } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.md, borderBottomColor: colors.outlineVariant }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8 }}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Notifications</Typography>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { padding: spacing.xl }]}>
        <View style={styles.emptyState}>
          <Ionicons name="notifications-off-outline" size={64} color={colors.outlineVariant} />
          <Typography variant="h3" color={colors.textSecondary} style={{ marginTop: spacing.md }}>
            You're all caught up!
          </Typography>
          <Typography variant="bodyMd" color={colors.outline} style={{ textAlign: 'center', marginTop: spacing.xs }}>
            When you receive alerts or updates, they will appear here.
          </Typography>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
  }
});

export default NotificationsScreen;
