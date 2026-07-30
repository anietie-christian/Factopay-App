import { useColorScheme } from 'react-native';
import { lightColors, darkColors } from './colors';
import { spacing } from './spacing';
import { typography } from './typography';
import { radii } from './radii';
import { elevation } from './elevation';
import { gradients } from './gradients';

export const useTheme = () => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  
  return {
    colors: isDark ? darkColors : lightColors,
    spacing,
    typography,
    radii,
    elevation,
    shadows: elevation, // alias for standard semantics
    gradients,
    isDark,
  };
};

export type Theme = ReturnType<typeof useTheme>;
