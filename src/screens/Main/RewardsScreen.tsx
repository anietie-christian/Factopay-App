import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../../navigation/types';

export const RewardsScreen = ({ navigation, route }: BottomTabScreenProps<TabParamList, 'RewardsTab'>) => {
  const { colors, spacing } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <View style={{ width: 24 }} />
        <Typography variant="h2" color={colors.text}>Rewards</Typography>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}15` }]}>
          <MaterialIcons name="card-giftcard" size={48} color={colors.primary} />
        </View>
        <Typography variant="h2" color={colors.text} style={{ marginTop: spacing.lg }}>
          Coming Soon
        </Typography>
        <Typography
          variant="bodyMd"
          color={colors.textSecondary}
          style={{ marginTop: spacing.sm, textAlign: 'center', paddingHorizontal: spacing.xxl }}
        >
          Earn points on every transfer and redeem them for exciting rewards.
        </Typography>
      </View>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RewardsScreen;
