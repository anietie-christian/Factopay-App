import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Typography } from './Typography';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

export const GlobalNetworkBanner = () => {
  const { colors, spacing } = useTheme();
  const styles = getStyles(colors, spacing);
  const [isConnected, setIsConnected] = useState<boolean | null>(true);
  const translateY = useRef(new Animated.Value(-100)).current;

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
      <MaterialIcons name="cloud-off" size={20} color={colors.error} />
      <View style={styles.textContainer}>
        <Typography variant="labelSm" color={colors.error} style={{ fontWeight: 'bold' }}>
          No Internet Connection
        </Typography>
        <Typography variant="labelSm" color={colors.error} style={{ marginTop: 2 }}>
          You're offline. Some features are unavailable.
        </Typography>
      </View>
    </Animated.View>
  );
};

const getStyles = (colors: any, spacing: any) => StyleSheet.create({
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
