export const colors = {
  white: '#FFFFFF',
  black: '#000000',

  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  green: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },

  red: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
  },

  amber: {
    50: '#FFF8E1',
    100: '#FFECB3',
    500: '#F59E0B',
    600: '#D97706',
  },

  blue: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    500: '#3B82F6',
    600: '#2563EB',
  },
} as const;

export const semanticColors = {
  bg: {
    primary: colors.white,
    secondary: colors.gray[50],
    tertiary: colors.gray[100],
    inverted: colors.gray[900],
    brand: colors.green[50],
    brandStrong: colors.green[100],
  },

  text: {
    primary: colors.gray[900],
    secondary: colors.gray[600],
    tertiary: colors.gray[500],
    inverse: colors.white,
    brand: colors.green[700],
    link: colors.green[600],
    disabled: colors.gray[400],
  },

  border: {
    light: colors.gray[200],
    medium: colors.gray[300],
    dark: colors.gray[400],
    brand: colors.green[400],
    error: colors.red[500],
    focus: colors.green[400],
  },

  status: {
    success: { bg: colors.green[100], text: colors.green[700], border: colors.green[300] },
    warning: { bg: colors.amber[50], text: colors.amber[600], border: colors.amber[100] },
    error: { bg: colors.red[50], text: colors.red[600], border: colors.red[100] },
    info: { bg: colors.blue[50], text: colors.blue[600], border: colors.blue[100] },
  },

  button: {
    primary: {
      fill: colors.green[400],
      fillHover: colors.green[500],
      fillActive: colors.green[600],
      fillDisabled: colors.gray[300],
      text: colors.black,
      textDisabled: colors.gray[500],
    },
    secondary: {
      fill: colors.green[50],
      fillHover: colors.green[100],
      fillActive: colors.green[200],
      fillDisabled: colors.gray[200],
      text: colors.green[700],
      textDisabled: colors.gray[400],
      border: colors.green[200],
    },
    tertiary: {
      fill: 'transparent',
      fillHover: colors.gray[100],
      fillActive: colors.gray[200],
      text: colors.green[400],
      textDisabled: colors.gray[400],
    },
    ghost: {
      fill: 'transparent',
      fillHover: colors.gray[100],
      fillActive: colors.gray[200],
      text: colors.gray[700],
      textDisabled: colors.gray[400],
    },
    destructive: {
      fill: colors.red[500],
      fillHover: colors.red[600],
      fillActive: colors.red[700],
      text: colors.white,
    },
  },

  input: {
    bg: colors.white,
    border: colors.gray[300],
    borderFocus: colors.green[400],
    borderError: colors.red[500],
    placeholder: colors.gray[400],
    text: colors.gray[900],
    label: colors.gray[700],
    errorText: colors.red[600],
  },

  card: {
    bg: colors.white,
    border: colors.gray[200],
    shadow: 'rgba(0, 0, 0, 0.04)',
    shadowHover: 'rgba(0, 0, 0, 0.08)',
  },

  overlay: {
    light: 'rgba(0, 0, 0, 0.32)',
    medium: 'rgba(0, 0, 0, 0.48)',
    heavy: 'rgba(0, 0, 0, 0.64)',
  },

  separator: colors.gray[200],

  accent: colors.green[400],
  accentHover: colors.green[500],
  accentActive: colors.green[600],
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
} as const;

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 1,
    elevation: 1,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 8,
  },
  '2xl': {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
  },
  brand: {
    shadowColor: colors.green[400],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;

export const typography = {
  fontFamily: {
    display: 'Inter_700Bold',
    heading: 'Inter_600SemiBold',
    body: 'Inter_400Regular',
    bodyMedium: 'Inter_500Medium',
    label: 'Inter_500Medium',
    button: 'Inter_600SemiBold',
    mono: 'SpaceMono_400Regular',
    monoMedium: 'SpaceMono_500Medium',
  },

  fontSize: {
    '2xs': 11,
    xs: 12,
    sm: 13,
    base: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 30,
    '5xl': 36,
    '6xl': 44,
  },

  lineHeight: {
    none: 1,
    tight: 1.2,
    snug: 1.35,
    normal: 1.5,
    relaxed: 1.65,
    loose: 2,
  },

  letterSpacing: {
    tighter: -0.8,
    tight: -0.4,
    normal: 0,
    wide: 0.4,
    wider: 0.8,
    widest: 1.5,
  },

  scale: {
    display: { size: 44, lineHeight: 52, weight: '700', letterSpacing: -1.0, family: 'display' },
    headline: { size: 32, lineHeight: 40, weight: '700', letterSpacing: -0.5, family: 'display' },
    title: { size: 24, lineHeight: 32, weight: '600', letterSpacing: -0.3, family: 'heading' },
    heading: { size: 20, lineHeight: 28, weight: '600', letterSpacing: -0.2, family: 'heading' },
    subheading: { size: 18, lineHeight: 24, weight: '500', letterSpacing: -0.1, family: 'heading' },

    bodyLg: { size: 16, lineHeight: 24, weight: '400', letterSpacing: 0, family: 'body' },
    body: { size: 14, lineHeight: 20, weight: '400', letterSpacing: 0, family: 'body' },
    bodySm: { size: 13, lineHeight: 18, weight: '400', letterSpacing: 0, family: 'body' },

    label: { size: 14, lineHeight: 20, weight: '500', letterSpacing: 0.1, family: 'label' },
    button: { size: 14, lineHeight: 20, weight: '600', letterSpacing: 0.2, family: 'button' },
    caption: { size: 12, lineHeight: 16, weight: '400', letterSpacing: 0.3, family: 'body' },
    overline: { size: 11, lineHeight: 16, weight: '500', letterSpacing: 1.0, family: 'label', textTransform: 'uppercase' },

    numberXl: { size: 48, lineHeight: 56, weight: '700', letterSpacing: -1.5, family: 'mono' },
    numberLg: { size: 32, lineHeight: 40, weight: '600', letterSpacing: -0.5, family: 'mono' },
    number: { size: 24, lineHeight: 32, weight: '500', letterSpacing: 0, family: 'mono' },
    numberSm: { size: 16, lineHeight: 24, weight: '500', letterSpacing: 0, family: 'mono' },
  },
} as const;

export const motion = {
  duration: {
    instant: 0,
    fastest: 100,
    fast: 150,
    normal: 250,
    slow: 350,
    slower: 500,
    slowest: 700,
  },

  easing: {
    standard: [0.4, 0, 0.2, 1] as const,
    enter: [0, 0, 0.2, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
    spring: { damping: 15, stiffness: 150 },
    springGentle: { damping: 20, stiffness: 120 },
    springBouncy: { damping: 12, stiffness: 180 },
  },

  transitions: {
    screen: { duration: 250, easing: 'standard' },
    modal: { duration: 200, easing: 'enter' },
    sheet: { duration: 300, easing: 'standard' },
    fab: { duration: 200, easing: 'springBouncy' },
    listItem: { duration: 150, easing: 'standard' },
    progress: { duration: 800, easing: 'springGentle' },
    micro: { duration: 100, easing: 'standard' },
  },
} as const;

export const breakpoints = {
  sm: 320,
  md: 375,
  lg: 428,
  xl: 768,
  '2xl': 1024,
} as const;

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  toast: 1700,
} as const;

export const theme = {
  colors: semanticColors,
  spacing,
  radii,
  shadows,
  typography,
  motion,
  breakpoints,
  zIndex,
} as const;

export type Theme = typeof theme;
export type Colors = typeof semanticColors;
export type Spacing = typeof spacing;
export type Radii = typeof radii;
export type Shadows = typeof shadows;
export type Typography = typeof typography;
export type Motion = typeof motion;

export function createTheme(colorScheme: 'light' | 'dark' = 'light'): Theme {
  if (colorScheme === 'dark') {
    return {
      ...theme,
      colors: {
        ...theme.colors as Colors,
        bg: {
          ...theme.colors.bg,
          primary: '#1A1A1A',
          secondary: '#212121',
          tertiary: '#2D2D2D',
          inverted: '#FFFFFF',
          brand: '#14532D',
          brandStrong: '#166534',
        },
        text: {
          ...theme.colors.text,
          primary: '#FFFFFF',
          secondary: '#BDBDBD',
          tertiary: '#9E9E9E',
          inverse: '#212121',
          brand: '#86EFAC',
          link: '#4ADE80',
        },
        border: {
          ...theme.colors.border,
          light: '#333333',
          medium: '#424242',
          dark: '#616161',
        },
        card: {
          ...theme.colors.card,
          bg: '#212121',
          border: '#333333',
          shadow: 'rgba(0, 0, 0, 0.2)',
          shadowHover: 'rgba(0, 0, 0, 0.3)',
        },
        input: {
          ...theme.colors.input,
          bg: '#2D2D2D',
          border: '#424242',
          text: '#FFFFFF',
          placeholder: '#757575',
          label: '#E0E0E0',
        },
        overlay: {
          ...theme.colors.overlay,
          light: 'rgba(0, 0, 0, 0.6)',
          medium: 'rgba(0, 0, 0, 0.7)',
          heavy: 'rgba(0, 0, 0, 0.8)',
        },
      },
    } as Theme;
  }
  return theme;
}