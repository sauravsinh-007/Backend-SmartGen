export const colors = {
  // Brand
  primary: '#7C4DFF',
  primaryLight: '#9E7FFF',
  primaryDark: '#5A30CC',
  secondary: '#00E5FF',
  secondaryLight: '#40EEFF',
  secondaryDark: '#00B2CC',
  accent: '#FF4081',
  accentLight: '#FF79A8',

  // Backgrounds
  background: {
    primary: '#0A0A0F',
    secondary: '#13131A',
    tertiary: '#1E1E2E',
    card: '#252535',
    elevated: '#2E2E42',
  },

  // Text
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0C8',
    tertiary: '#6B6B8A',
    disabled: '#3E3E58',
    inverse: '#0A0A0F',
  },

  // Borders
  border: {
    default: 'rgba(255,255,255,0.08)',
    light: 'rgba(255,255,255,0.12)',
    strong: 'rgba(255,255,255,0.20)',
    focus: 'rgba(124,77,255,0.60)',
  },

  // Glassmorphism
  glass: {
    background: 'rgba(255,255,255,0.05)',
    border: 'rgba(255,255,255,0.10)',
    tint: 'rgba(124,77,255,0.10)',
  },

  // Status
  success: '#00E676',
  successBg: 'rgba(0,230,118,0.12)',
  warning: '#FFD740',
  warningBg: 'rgba(255,215,64,0.12)',
  error: '#FF5252',
  errorBg: 'rgba(255,82,82,0.12)',
  info: '#40C4FF',
  infoBg: 'rgba(64,196,255,0.12)',

  // Gradients (use with LinearGradient)
  gradients: {
    primary: ['#7C4DFF', '#5A30CC'],
    primaryHorizontal: ['#9E7FFF', '#7C4DFF'],
    secondary: ['#00E5FF', '#00B2CC'],
    accent: ['#FF4081', '#CC1A5A'],
    dark: ['#13131A', '#0A0A0F'],
    card: ['#252535', '#1E1E2E'],
    purple: ['#7C4DFF', '#FF4081'],
    teal: ['#00E5FF', '#7C4DFF'],
    success: ['#00E676', '#00B248'],
  },

  // Category colors
  categories: {
    tops: '#7C4DFF',
    bottoms: '#00E5FF',
    footwear: '#FF4081',
    accessories: '#FFD740',
    outerwear: '#00E676',
    dresses: '#FF6B35',
    suits: '#40C4FF',
    activewear: '#69F0AE',
  },

  // Occasion colors
  occasions: {
    casual: '#00E5FF',
    formal: '#7C4DFF',
    business: '#40C4FF',
    sport: '#00E676',
    party: '#FF4081',
    beach: '#FFD740',
    travel: '#FF6B35',
  },

  // Day colors (for weekly planner)
  days: [
    '#7C4DFF',
    '#FF4081',
    '#00E5FF',
    '#00E676',
    '#FFD740',
    '#FF6B35',
    '#40C4FF',
  ],

  // Overlay
  overlay: 'rgba(0,0,0,0.7)',
  overlayLight: 'rgba(0,0,0,0.4)',

  // Transparent
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type Colors = typeof colors;
