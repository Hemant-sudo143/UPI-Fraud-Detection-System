import { Platform } from 'react-native';

export const typography = {
  fontFamily: {
    regular: Platform.OS === 'ios' ? 'SF Pro Display' : 'sans-serif',
    medium: Platform.OS === 'ios' ? 'SF Pro Display' : 'sans-serif-medium',
    bold: Platform.OS === 'ios' ? 'SF Pro Display' : 'sans-serif',
    mono: Platform.OS === 'ios' ? 'SF Mono' : 'monospace',
  },
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 32,
    display: 42,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
};