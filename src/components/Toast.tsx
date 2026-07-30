import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, PanResponder, TouchableOpacity } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  onDismiss: (id: string) => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ id, message, type, onDismiss, duration = 3000 }) => {
  const { colors, spacing, radii, elevation } = useTheme();
  const insets = useSafeAreaInsets();
  
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: insets.top + spacing.md,
        useNativeDriver: true,
        damping: 15,
        stiffness: 150,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      dismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss(id);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -20) {
          dismiss();
        } else {
          // Snap back
          Animated.spring(translateY, {
            toValue: insets.top + spacing.md,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy < 0) {
          translateY.setValue(insets.top + spacing.md + gestureState.dy);
        }
      }
    })
  ).current;

  const getStyle = () => {
    switch (type) {
      case 'success':
        return { bg: colors.success, icon: 'check-circle', color: colors.onPrimary };
      case 'error':
        return { bg: colors.error, icon: 'error', color: colors.onPrimary };
      case 'warning':
        return { bg: colors.warning, icon: 'warning', color: colors.onPrimary };
      case 'info':
      default:
        return { bg: colors.primary, icon: 'info', color: colors.onPrimary };
    }
  };

  const styleParams = getStyle();

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
          paddingHorizontal: spacing.md,
          zIndex: 1000,
        }
      ]}
    >
      <TouchableOpacity activeOpacity={0.9} onPress={dismiss} style={{ width: '100%' }}>
        <View style={[
          styles.toast,
          {
            backgroundColor: styleParams.bg,
            borderRadius: radii.md,
            padding: spacing.md,
            ...elevation.raised,
          }
        ]}>
          <MaterialIcons name={styleParams.icon as any} size={24} color={styleParams.color} />
          <Typography variant="bodyMd" style={[styles.message, { color: styleParams.color }]}>
            {message}
          </Typography>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  message: {
    marginLeft: 12,
    flex: 1,
  }
});
