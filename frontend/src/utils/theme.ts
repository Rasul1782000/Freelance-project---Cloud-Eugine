export const colors = {
  primary: "#7C3AED",
  primaryLight: "#8B5CF6",
  primaryDark: "#5B21B6",
  primaryBg: "#F5F3FF",
  primary100: "#DDD6FE",
  secondary: "#F97316",
  secondaryLight: "#FB923C",
  background: "#FAFAFA",
  surface: "#FFFFFF",
  text: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  textInverse: "#FFFFFF",
  text700: "#374151",
  text600: "#4B5563",
  border: "#E5E7EB",
  borderLight: "#F3F4F6",
  borderDark: "#D1D5DB",
  error: "#EF4444",
  errorBg: "#FEE2E2",
  success: "#10B981",
  successBg: "#D1FAE5",
  warning: "#F59E0B",
  warningBg: "#FEF3C7",
  info: "#3B82F6",
  infoBg: "#DBEAFE",
  star: "#F59E0B",
  starBg: "#FEF3C7",
  overlay: "rgba(0,0,0,0.4)",
  gradientStart: "#7C3AED",
  gradientEnd: "#6D28D9",
  glassBg: "rgba(255,255,255,0.85)",
  amber500: "#F59E0B",
  green500: "#10B981",
  yellow500: "#F59E0B",
  blue500: "#3B82F6",
  red500: "#EF4444",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const animation = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    default: [0.4, 0, 0.2, 1],
    spring: { damping: 15, stiffness: 150 },
  },
};
