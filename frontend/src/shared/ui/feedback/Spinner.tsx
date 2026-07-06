import React from 'react';
import { View, ActivityIndicator, StyleProp, ViewStyle } from 'react-native';
import { useColors } from '@theme';

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

interface SpinnerProps {
  size?: SpinnerSize;
  color?: string;
  fullScreen?: boolean;
  overlay?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const SIZE_MAP: Record<SpinnerSize, number> = {
  sm: 16,
  md: 24,
  lg: 36,
  xl: 48,
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color,
  fullScreen = false,
  overlay = false,
  style,
  accessibilityLabel = 'Loading',
}) => {
  const colors = useColors();
  const spinnerColor = color || colors.accent;

  if (fullScreen) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg.primary, ...(style as any) }}>
        <ActivityIndicator size={SIZE_MAP[size] as any} color={spinnerColor} />
      </View>
    );
  }

  if (overlay) {
    return (
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: colors.overlay.light,
        zIndex: 100,
        ...(style as any),
      }}>
        <View style={{
          backgroundColor: colors.bg.primary,
          borderRadius: 16,
          padding: 24,
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
        }}>
          <ActivityIndicator size={SIZE_MAP[size] as any} color={spinnerColor} />
        </View>
      </View>
    );
  }

  return (
    <View style={[{ alignItems: 'center', justifyContent: 'center' }, style as any]}>
      <ActivityIndicator size={SIZE_MAP[size] as any} color={spinnerColor} />
    </View>
  );
};

Spinner.displayName = 'Spinner';