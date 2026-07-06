import React from 'react';
import { View, Text, Image, StyleProp, ViewStyle } from 'react-native';
import { useColors, useRadii } from '@theme';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: AvatarSize;
  style?: StyleProp<ViewStyle>;
  showBadge?: boolean;
  badgeColor?: string;
  onPress?: () => void;
}

const SIZE_MAP: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
  '2xl': 80,
};

const FONT_MAP: Record<AvatarSize, number> = {
  xs: 10,
  sm: 13,
  md: 16,
  lg: 18,
  xl: 24,
  '2xl': 30,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getColorFromName(name: string): string {
  const colors = [
    '#4ADE80', '#22C55E', '#16A34A', '#15803D',
    '#3B82F6', '#8B5CF6', '#EC4899', '#F97316',
    '#14B8A6', '#6366F1', '#D946EF', '#0EA5E9',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  uri,
  size = 'md',
  style,
  showBadge = false,
  badgeColor,
}) => {
  const colors = useColors();
  const radii = useRadii();
  const dimension = SIZE_MAP[size];
  const fontSize = FONT_MAP[size];
  const bgColor = getColorFromName(name);

  return (
    <View style={[{ position: 'relative' }, style as any]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            backgroundColor: colors.bg.secondary,
          }}
        />
      ) : (
        <View style={{
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
          backgroundColor: bgColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Text style={{
            fontSize,
            fontWeight: '700',
            color: colors.white,
            lineHeight: fontSize * 1.2,
          }}>
            {getInitials(name)}
          </Text>
        </View>
      )}

      {showBadge && (
        <View style={{
          position: 'absolute',
          bottom: -1,
          right: -1,
          width: dimension * 0.3,
          height: dimension * 0.3,
          borderRadius: dimension * 0.15,
          backgroundColor: badgeColor || colors.accent,
          borderWidth: 2,
          borderColor: colors.white,
        }} />
      )}
    </View>
  );
};