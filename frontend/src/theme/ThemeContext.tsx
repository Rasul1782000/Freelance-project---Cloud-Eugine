import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { Theme, createTheme } from './tokens';

interface ThemeContextValue {
  theme: Theme;
  colorScheme: 'light' | 'dark';
  toggleColorScheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children, initialColorScheme = 'light' }: { children: ReactNode; initialColorScheme?: 'light' | 'dark' }) {
  const [colorScheme, setColorScheme] = React.useState<'light' | 'dark'>(initialColorScheme);

  const theme = useMemo(() => createTheme(colorScheme), [colorScheme]);

  const toggleColorScheme = () => {
    setColorScheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, colorScheme, toggleColorScheme }}>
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

export function useBreakpoints() {
  return useTheme().theme.breakpoints;
}