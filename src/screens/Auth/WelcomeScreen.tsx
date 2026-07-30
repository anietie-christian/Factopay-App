import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, SafeAreaView } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';

export const WelcomeScreen = ({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Welcome'>) => {
  const { colors, spacing, radii } = useTheme();
  const fadeAnim1 = useRef(new Animated.Value(0)).current;
  const fadeAnim2 = useRef(new Animated.Value(0)).current;
  const fadeAnim3 = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      Animated.timing(fadeAnim1, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(fadeAnim2, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(fadeAnim3, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim1, fadeAnim2, fadeAnim3, scaleAnim]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.primary }]}>
      
      <View style={styles.topSection}>
        <Animated.View style={[
          styles.logoContainer, 
          { 
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderColor: 'rgba(255,255,255,0.2)',
            borderRadius: radii.full,
            marginBottom: spacing.xl,
            transform: [{ scale: scaleAnim }] 
          }
        ]}>
          <MaterialIcons name="currency-exchange" size={64} color={colors.onPrimary} />
        </Animated.View>
        <Animated.View style={{ opacity: fadeAnim1, transform: [{ translateY: fadeAnim1.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
          <Typography variant="heroBalance" color={colors.onPrimary} style={{ fontSize: 42 }}>
            FactoPay
          </Typography>
        </Animated.View>
      </View>

      <View style={styles.middleSection}>
        <Animated.View style={[
          styles.textWrap, 
          { paddingTop: spacing.lg, opacity: fadeAnim2, transform: [{ translateY: fadeAnim2.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
        ]}>
          <Typography variant="h2" color={colors.onPrimary} align="center" style={{ marginBottom: spacing.sm }}>
            Instant Global Transfers
          </Typography>
          <Typography variant="bodyLg" color={'rgba(255, 255, 255, 0.7)'} align="center" style={{ paddingHorizontal: spacing.md }}>
            Send money worldwide securely and in seconds.
          </Typography>
        </Animated.View>
      </View>

      <Animated.View 
        style={[
          styles.bottomSection, 
          { paddingBottom: spacing.xxl, gap: spacing.md, paddingHorizontal: spacing.marginMobile, opacity: fadeAnim3, transform: [{ translateY: fadeAnim3.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
        ]}
      >
        <Button 
          title="Log In" 
          onPress={() => navigation.navigate('Login')} 
          variant="secondary"
          style={{ backgroundColor: colors.onPrimary }}
        />
        <Button 
          title="Create Account" 
          onPress={() => navigation.navigate('Register')} 
          variant="outline"
          style={{ borderColor: 'rgba(255,255,255,0.5)' }}
          textColor={colors.onPrimary}
        />
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  logoContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  middleSection: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  textWrap: {
    alignItems: 'center',
  },
  bottomSection: {
  },
});

export default WelcomeScreen;
