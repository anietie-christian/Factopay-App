import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const KycSelfieScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'KycSelfie'>) => {
  const { colors, spacing, radii } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <View style={[styles.container, { padding: spacing.marginMobile }]}>
        <View style={[styles.topBar, { marginBottom: spacing.xl }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <MaterialIcons name="arrow-back-ios" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.header, { marginBottom: spacing.xl }]}>
          <Typography variant="h1" color={colors.text}>Take a Selfie</Typography>
          <Typography variant="bodyLg" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
            We need to match your face with your ID document.
          </Typography>
        </View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.surfaceContainer, borderRadius: radii.full, marginHorizontal: 40, marginBottom: spacing.xl }}>
          <MaterialIcons name="face" size={64} color={colors.textSecondary} />
          <Typography variant="bodyMd" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
            Camera Placeholder
          </Typography>
        </View>

        <Button 
          title="Submit Verification" 
          onPress={() => navigation.navigate('KycStatus')} 
          style={{ width: '100%' }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  topBar: { width: '100%', alignItems: 'flex-start' },
  header: { alignItems: 'center' },
});
export default KycSelfieScreen;
