// FrenFile - Light & Dark Theme

export const lightColors = {
  background: '#FAFAFA',
  foreground: '#1A1A1A',
  card: '#FFFFFF',
  cardForeground: '#1A1A1A',
  primary: '#2D2D2D',
  primaryForeground: '#FFFFFF',
  secondary: '#F5F5F5',
  secondaryForeground: '#4D4D4D',
  muted: '#F0F0F0',
  mutedForeground: '#737373',
  accent: '#F5F5F0',
  accentForeground: '#404040',
  destructive: '#DC2626',
  destructiveForeground: '#FFFFFF',
  border: '#E5E5E5',
  input: '#F5F5F5',
  overlay: 'rgba(0, 0, 0, 0.5)',
  primaryOpacity10: 'rgba(45, 45, 45, 0.1)',
  primaryOpacity20: 'rgba(45, 45, 45, 0.2)',
  destructiveOpacity10: 'rgba(220, 38, 38, 0.1)',
}

export const darkColors = {
  background: '#0F0F0F',
  foreground: '#F5F5F5',
  card: '#1A1A1A',
  cardForeground: '#F5F5F5',
  primary: '#E5E5E5',
  primaryForeground: '#1A1A1A',
  secondary: '#262626',
  secondaryForeground: '#A3A3A3',
  muted: '#1F1F1F',
  mutedForeground: '#737373',
  accent: '#1A1A1A',
  accentForeground: '#D4D4D4',
  destructive: '#EF4444',
  destructiveForeground: '#FFFFFF',
  border: '#2E2E2E',
  input: '#262626',
  overlay: 'rgba(0, 0, 0, 0.7)',
  primaryOpacity10: 'rgba(229, 229, 229, 0.1)',
  primaryOpacity20: 'rgba(229, 229, 229, 0.2)',
  destructiveOpacity10: 'rgba(239, 68, 68, 0.1)',
}

// Default export for backward compatibility
export let colors = lightColors

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
}

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 20,
  full: 9999,
}

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
}

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
}