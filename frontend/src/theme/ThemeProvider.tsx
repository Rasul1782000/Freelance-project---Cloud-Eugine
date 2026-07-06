import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { theme, type Theme } from './tokens';

interface ThemeContextValue {
  theme: Theme;
  colorScheme: 'light' | 'dark';
  toggleColorScheme: () => void;
  setColorScheme: (scheme: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [colorScheme, setColorScheme] = React.useState<'light' | 'dark'>('light');

  const toggleColorScheme = React.useCallback(() => {
    setColorScheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const value = useMemo(() => ({
    theme,
    colorScheme,
    toggleColorScheme,
    setColorScheme,
  }), [colorScheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function useColors() {
  return useTheme().theme.colors;
}

export function useSpacing() {
  return useTheme().theme.spacing;
}

export function useRadii() {
  return useTheme().theme.radii;
}

export function useShadows() {
  return useTheme().theme.shadows;
}

export function useTypography() {
  return useTheme().theme.typography;
}

export function useMotion() {
  return useTheme().theme.motion;
}