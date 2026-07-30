import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const KycRejectedScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'KycRejected'>) => {
  const { colors, spacing, radii } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.iconWrap, { backgroundColor: `${colors.error}1A`, borderRadius: radii.full, marginBottom: spacing.xl }]}>
          <MaterialIcons name="error-outline" size={64} color={colors.error} />
        </View>

        <Typography variant="h2" color={colors.text} align="center" style={{ marginBottom: spacing.md }}>
          Verification Failed
        </Typography>

        <Typography variant="bodyLg" color={colors.textSecondary} align="center" style={{ marginBottom: spacing.xxl }}>
          We couldn't verify your identity. Please make sure your document is clear and matches your selfie.
        </Typography>

        <Button 
          title="Try Again" 
          onPress={() => navigation.navigate('KycIntro')} 
          style={{ width: '100%' }}
        />
        <Button 
          title="Contact Support" 
          variant="outline"
          onPress={() => {}} 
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
export default KycRejectedScreen;
