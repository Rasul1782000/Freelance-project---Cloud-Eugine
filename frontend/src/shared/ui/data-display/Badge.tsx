import React from 'react';
import { View, Text, StyleProp, ViewStyle } from 'react-native';
import { useColors, useSpacing, useRadii, useTypography } from '@theme';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'brand';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  label: string;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  outlined?: boolean;
  dot?: boolean;
}

const SIZE_MAP: Record<BadgeSize, { px: number; py: number; fontSize: number; dotSize: number }> = {
  sm: { px: 8, py: 2, fontSize: 11, dotSize: 6 },
  md: { px: 10, py: 3, fontSize: 12, dotSize: 8 },
  lg: { px: 12, py: 4, fontSize: 13, dotSize: 10 },
};

const VARIANT_MAP: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  success: { bg: '#DCFCE7', text: '#15803D', border: '#BBF7D0' },
  warning: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
  error: { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' },
  info: { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' },
  neutral: { bg: '#F5F5F5', text: '#616161', border: '#E0E0E0' },
  brand: { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'brand',
  size = 'md',
  label,
  icon,
  style,
  outlined = false,
  dot = false,
}) => {
  const colors = useColors();
  const radii = useRadii();
  const config = SIZE_MAP[size];
  const variantConfig = VARIANT_MAP[variant];

  return (
    <View style={[{
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: config.px,
      paddingVertical: config.py,
      borderRadius: radii.full,
      backgroundColor: outlined ? 'transparent' : variantConfig.bg,
      borderWidth: outlined ? 1.5 : 0,
      borderColor: outlined ? variantConfig.border : 'transparent',
      alignSelf: 'flex-start',
    }, style as any]}>
      {dot && (
        <View style={{
          width: config.dotSize, height: config.dotSize,
          borderRadius: config.dotSize / 2,
          backgroundColor: variantConfig.text,
        }} />
      )}
      {icon}
      <Text style={{
        fontSize: config.fontSize,
        lineHeight: config.fontSize * 1.4,
        fontWeight: '600',
        color: variantConfig.text,
      }}>
        {label}
      </Text>
    </View>
  );
};