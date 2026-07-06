import React from 'react';
import { View, Pressable, StyleProp, ViewStyle } from 'react-native';
import { useColors, useRadii, useSpacing, useShadows } from '@theme';

type SpacingKey = keyof ReturnType<typeof useSpacing>;
type RadiusKey = keyof ReturnType<typeof useRadii>;
type ShadowKey = keyof ReturnType<typeof useShadows>;

type CardElevation = 'flat' | 'raised' | 'floating' | 'xl' | 'brand';

interface CardProps {
  children: React.ReactNode;
  elevation?: CardElevation;
  padding?: SpacingKey;
  borderRadius?: RadiusKey;
  bg?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  bordered?: boolean;
  borderColor?: string;
}

const ELEVATION_MAP: Record<CardElevation, ShadowKey> = {
  flat: 'none',
  raised: 'sm',
  floating: 'md',
  xl: 'xl',
  brand: 'md',
};

export const Card: React.FC<CardProps> = ({
  children,
  elevation = 'raised',
  padding = 4,
  borderRadius = 'lg',
  bg,
  onPress,
  onLongPress,
  style,
  disabled = false,
  bordered,
  borderColor: borderColorProp,
}) => {
  const colors = useColors();
  const radii = useRadii();
  const spacing = useSpacing();
  const shadows = useShadows();

  const shadowStyle = shadows[ELEVATION_MAP[elevation]];
  const isBordered = bordered ?? (elevation === 'flat' || elevation === 'raised');
  const bgColor = bg || colors.card.bg;
  const borderColor = borderColorProp || (isBordered ? colors.border.light : 'transparent');

  const cardStyle: ViewStyle = {
    backgroundColor: bgColor,
    borderRadius: radii[borderRadius],
    padding: spacing[padding],
    borderWidth: isBordered ? 1 : 0,
    borderColor,
    overflow: 'hidden',
    ...shadowStyle,
  };

  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={disabled}
        style={({ pressed }) => [
          cardStyle,
          { opacity: pressed && !disabled ? 0.96 : 1 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[cardStyle, style]}>{children}</View>;
};

Card.displayName = 'Card';