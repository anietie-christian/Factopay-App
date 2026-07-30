import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const SettingsScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'Settings'>) => {
  const { colors, spacing } = useTheme();

  const settingsOptions = [
    { id: '1', title: 'Currency', subtitle: 'USD ($)', icon: 'attach-money' },
    { id: '2', title: 'Language', subtitle: 'English (US)', icon: 'language' },
    { id: '3', title: 'Notifications', subtitle: 'Push, Email, SMS', icon: 'notifications' },
    { id: '4', title: 'Theme', subtitle: 'System Default', icon: 'brightness-6' },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Settings</Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.marginMobile }}>
        <Typography variant="labelSm" color={colors.textSecondary} style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}>
          APP PREFERENCES
        </Typography>
        
        <Card elevationVariant="flat" style={{ padding: 0 }}>
          {settingsOptions.map((item, index) => (
            <TouchableOpacity 
              key={item.id} 
              style={[
                styles.optionRow, 
                { 
                  padding: spacing.md,
                  borderBottomWidth: index === settingsOptions.length - 1 ? 0 : 1,
                  borderBottomColor: colors.outlineVariant
                }
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialIcons name={item.icon as any} size={24} color={colors.primary} />
                <View style={{ marginLeft: spacing.md }}>
                  <Typography variant="bodyLg" color={colors.text}>{item.title}</Typography>
                  <Typography variant="caption" color={colors.textSecondary}>{item.subtitle}</Typography>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.outlineVariant} />
            </TouchableOpacity>
          ))}
        </Card>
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
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }
});
export default SettingsScreen;
