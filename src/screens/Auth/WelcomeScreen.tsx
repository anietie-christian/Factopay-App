import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, SafeAreaView, Animated, Dimensions } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { MaterialIcons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

export const WelcomeScreen = ({ navigation }: any) => {
  const fadeAnimLogo = useRef(new Animated.Value(0)).current;
  const scaleAnimLogo = useRef(new Animated.Value(0.9)).current;
  
  const fadeAnimText = useRef(new Animated.Value(0)).current;
  const slideAnimText = useRef(new Animated.Value(20)).current;

  const fadeAnimButtons = useRef(new Animated.Value(0)).current;
  const slideAnimButtons = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      // 1. Logo fades and scales in
      Animated.parallel([
        Animated.timing(fadeAnimLogo, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnimLogo, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      // 2. Text slides up and fades in
      Animated.parallel([
        Animated.timing(fadeAnimText, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnimText, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // 3. Buttons slide up and fade in
      Animated.parallel([
        Animated.timing(fadeAnimButtons, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnimButtons, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <View style={styles.topSection}>
          <Animated.View style={{ 
            opacity: fadeAnimLogo, 
            transform: [{ scale: scaleAnimLogo }],
            alignItems: 'center'
          }}>
            <View style={styles.logoContainer}>
              <MaterialIcons name="currency-exchange" size={64} color={colors.primary} />
            </View>
            <Typography variant="h1" color={colors.primary} style={styles.brandName}>
              FactoPay
            </Typography>
          </Animated.View>
        </View>

        <View style={styles.middleSection}>
          <Animated.View style={{ 
            opacity: fadeAnimText, 
            transform: [{ translateY: slideAnimText }],
            alignItems: 'center'
          }}>
            <Typography variant="h2" color={colors.onSurface} style={styles.tagline}>
              Fast, Secure Global Transfers
            </Typography>
            <Typography variant="bodyLg" color={colors.onSurfaceVariant} style={styles.subtext}>
              Send money home in seconds. Experience banking designed for the global citizen.
            </Typography>
          </Animated.View>
        </View>

        <Animated.View style={[styles.bottomSection, { 
          opacity: fadeAnimButtons, 
          transform: [{ translateY: slideAnimButtons }] 
        }]}>
          <Button 
            title="Log In" 
            onPress={() => navigation.navigate('Login')} 
            style={styles.button}
          />
          <Button 
            title="Create Account" 
            onPress={() => navigation.navigate('Register')} 
            variant="outlined"
            style={styles.button}
          />
        </Animated.View>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: {
    flex: 1,
    paddingHorizontal: spacing.marginMobile,
    justifyContent: 'space-between',
  },
  topSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: spacing.xl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  brandName: {
    fontSize: 42,
    letterSpacing: -1,
  },
  middleSection: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  tagline: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtext: {
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 24,
  },
  bottomSection: {
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  button: {
    width: '100%',
  },
});

export default WelcomeScreen;
