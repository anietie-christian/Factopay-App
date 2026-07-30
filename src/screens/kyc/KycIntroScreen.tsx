import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const KycIntroScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'KycIntro'>) => {
  const { colors, spacing, radii } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.iconWrap, { backgroundColor: `${colors.primary}1A`, borderRadius: radii.full, marginBottom: spacing.xl }]}>
          <MaterialIcons name="fact-check" size={64} color={colors.primary} />
        </View>

        <Typography variant="h2" color={colors.text} align="center" style={{ marginBottom: spacing.md }}>
          Verify Your Identity
        </Typography>

        <Typography variant="bodyLg" color={colors.textSecondary} align="center" style={{ marginBottom: spacing.xxl }}>
          To keep FactoPay secure, we need to verify your identity. This will only take a few minutes.
        </Typography>

        <Button 
          title="Continue" 
          onPress={() => navigation.navigate('KycDocument')} 
          style={{ width: '100%' }}
        />
        <Button 
          title="Skip for now" 
          variant="outline"
          onPress={() => navigation.goBack()} 
          style={{ width: '100%', marginTop: spacing.md }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  iconWrap: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center' },
});
export default KycIntroScreen;
