import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Typography } from './Typography';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export const GlobalNetworkBanner = () => {
  const [isConnected, setIsConnected] = useState<boolean | null>(true);
  const translateY = new Animated.Value(-100);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      // isConnected can be null on initial mount, but we assume true until proven false to prevent flash
      const isOnline = state.isConnected !== false && state.isInternetReachable !== false;
      setIsConnected(isOnline);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isConnected === false) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isConnected]);

  if (isConnected !== false) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <MaterialIcons name="cloud-off" size={20} color={colors.onErrorContainer} />
      <View style={styles.textContainer}>
        <Typography variant="labelSm" color={colors.onErrorContainer} style={{ fontWeight: 'bold' }}>
          No Internet Connection
        </Typography>
        <Typography variant="labelSm" color={colors.onErrorContainer} style={{ marginTop: 2 }}>
          You're offline. Some features are unavailable.
        </Typography>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffdad6', // error-container
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.marginMobile,
    paddingTop: 50, // accommodate safe area notch
    paddingBottom: spacing.sm,
    zIndex: 9999, // ensures it sits above absolutely everything
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(186, 26, 26, 0.2)', // error with opacity
  },
  textContainer: {
    marginLeft: spacing.sm,
  },
});
