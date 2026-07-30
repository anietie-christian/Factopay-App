import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { Typography } from './Typography';
import * as Haptics from 'expo-haptics';

export const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { bottom } = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[
      styles.tabBarContainer,
      {
        bottom: Math.max(bottom, 24),
        ...Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.1,
            shadowRadius: 20,
          },
          android: {
            elevation: 8,
          },
        }),
      }
    ]}>
      <View style={[styles.tabBarInner, { backgroundColor: colors.surface }]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              Haptics.selectionAsync();
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          // Define Icons
          let iconName: keyof typeof MaterialIcons.glyphMap = 'help';
          if (route.name === 'WalletTab') iconName = 'account-balance-wallet';
          else if (route.name === 'HistoryTab') iconName = 'history';
          else if (route.name === 'SendTab') iconName = 'send';
          else if (route.name === 'RewardsTab') iconName = 'card-giftcard';
          else if (route.name === 'ProfileTab') iconName = 'person';

          // Handle the SendTab differently (Center Prominent Button)
          if (route.name === 'SendTab') {
            return (
              <TouchableOpacity
                key={index}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                testID={options.tabBarTestID}
                onPress={onPress}
                onLongPress={onLongPress}
                activeOpacity={0.8}
                style={styles.centerTab}
              >
                <View style={[styles.centerTabInner, { backgroundColor: colors.primary }]}>
                  <MaterialIcons name="send" size={24} color={colors.onPrimary} />
                </View>
              </TouchableOpacity>
            );
          }

          // Render Normal Tabs
          return (
            <TouchableOpacity
              key={index}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.8}
              style={styles.tab}
            >
              <View style={[styles.iconContainer, isFocused && { backgroundColor: `${colors.primary}15` }]}>
                <View style={styles.iconWrapper}>
                  <MaterialIcons
                    name={iconName}
                    size={28}
                    color={isFocused ? colors.primary : colors.textSecondary}
                  />
                  {/* Badge for Profile Tab */}
                  {route.name === 'ProfileTab' && (
                    <View style={[styles.badgeDot, { backgroundColor: colors.error, borderColor: colors.surface }]} />
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 70,
  },
  tabBarInner: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Slight overlap for visual pop
    marginTop: -20,
  },
  centerTabInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#0D9488', // using primary color generally
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  badgeDot: {
    position: 'absolute',
    top: 0,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
});
