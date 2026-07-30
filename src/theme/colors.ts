export const lightColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceContainer: '#F1F5F9',
  primary: '#004E60', // Trustworthy deep teal
  onPrimary: '#FFFFFF',
  secondary: '#E6F5F8',
  onSecondary: '#004E60',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  text: '#0F172A',
  textSecondary: '#64748B',
  outline: '#E2E8F0',
  outlineVariant: '#CBD5E1',
};

export const darkColors = {
  background: '#0F172A',
  surface: '#1E293B',
  surfaceContainer: '#334155',
  primary: '#38BDF8', // Brighter teal for dark mode
  onPrimary: '#0F172A',
  secondary: '#1E293B', // Subtle secondary
  onSecondary: '#38BDF8',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  outline: '#334155',
  outlineVariant: '#475569',
};

// Default export for backward compatibility, though we should transition to useTheme
export const colors = lightColors;
