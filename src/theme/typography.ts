import { Platform } from 'react-native';

// Uses system fonts by default.
// To use Poppins: place .ttf files in src/assets/fonts/ and restore font loading in App.tsx
const font = {
  regular: Platform.select({ ios: undefined, android: 'sans-serif', web: 'system-ui, sans-serif' }),
  medium: Platform.select({ ios: undefined, android: 'sans-serif-medium', web: 'system-ui, sans-serif' }),
  semiBold: Platform.select({ ios: undefined, android: 'sans-serif-medium', web: 'system-ui, sans-serif' }),
  bold: Platform.select({ ios: undefined, android: 'sans-serif-bold', web: 'system-ui, sans-serif' }),
};

export const typography = {
  fonts: font,

  display: {
    large: { fontFamily: font.bold, fontWeight: '700' as const, fontSize: 40, lineHeight: 48, letterSpacing: -0.5 },
    medium: { fontFamily: font.bold, fontWeight: '700' as const, fontSize: 32, lineHeight: 40, letterSpacing: -0.3 },
    small: { fontFamily: font.semiBold, fontWeight: '600' as const, fontSize: 28, lineHeight: 36 },
  },

  heading: {
    h1: { fontFamily: font.bold, fontWeight: '700' as const, fontSize: 24, lineHeight: 32 },
    h2: { fontFamily: font.semiBold, fontWeight: '600' as const, fontSize: 20, lineHeight: 28 },
    h3: { fontFamily: font.semiBold, fontWeight: '600' as const, fontSize: 18, lineHeight: 26 },
    h4: { fontFamily: font.medium, fontWeight: '500' as const, fontSize: 16, lineHeight: 24 },
  },

  body: {
    large: { fontFamily: font.regular, fontWeight: '400' as const, fontSize: 16, lineHeight: 24 },
    medium: { fontFamily: font.regular, fontWeight: '400' as const, fontSize: 14, lineHeight: 22 },
    small: { fontFamily: font.regular, fontWeight: '400' as const, fontSize: 12, lineHeight: 18 },
  },

  label: {
    large: { fontFamily: font.medium, fontWeight: '500' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
    medium: { fontFamily: font.medium, fontWeight: '500' as const, fontSize: 12, lineHeight: 18, letterSpacing: 0.1 },
    small: { fontFamily: font.medium, fontWeight: '500' as const, fontSize: 10, lineHeight: 14, letterSpacing: 0.5 },
  },

  caption: { fontFamily: font.regular, fontWeight: '400' as const, fontSize: 11, lineHeight: 16, letterSpacing: 0.3 },

  button: {
    large: { fontFamily: font.semiBold, fontWeight: '600' as const, fontSize: 16, lineHeight: 24, letterSpacing: 0.2 },
    medium: { fontFamily: font.semiBold, fontWeight: '600' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.2 },
    small: { fontFamily: font.medium, fontWeight: '500' as const, fontSize: 12, lineHeight: 18, letterSpacing: 0.3 },
  },
} as const;
