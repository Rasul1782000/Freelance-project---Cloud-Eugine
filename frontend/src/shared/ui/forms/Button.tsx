import React, { useRef } from 'react';
import { Pressable, ActivityIndicator, Animated, StyleProp, ViewStyle } from 'react-native';
import { useColors, useSpacing, useRadii } from '@theme';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'destructive' | 'success' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';
type SpacingKey = keyof ReturnType<typeof useSpacing>;
type RadiusKey = keyof ReturnType<typeof useRadii>;

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const SIZE_CONFIG: Record<ButtonSize, { px: SpacingKey; py: SpacingKey; gap: number; height: number; borderRadius: RadiusKey; fontSize: number }> = {
  sm: { px: 3, py: 1, gap: 6, height: 36, borderRadius: 'sm', fontSize: 13 },
  md: { px: 4, py: 2, gap: 8, height: 44, borderRadius: 'md', fontSize: 14 },
  lg: { px: 6, py: 2, gap: 8, height: 52, borderRadius: 'md', fontSize: 15 },
  xl: { px: 8, py: 3, gap: 10, height: 60, borderRadius: 'lg', fontSize: 16 },
};

function getButtonColors(variant: ButtonVariant, colors: ReturnType<typeof useColors>) {
  const b = colors.button;
  switch (variant) {
    case 'primary': return { fill: b.primary.fill, fillHover: b.primary.fillHover, fillActive: b.primary.fillActive, fillDisabled: b.primary.fillDisabled, text: b.primary.text, textDisabled: b.primary.textDisabled };
    case 'secondary': return { fill: b.secondary.fill, fillHover: b.secondary.fillHover, fillActive: b.secondary.fillActive, fillDisabled: b.secondary.fillDisabled, text: b.secondary.text, textDisabled: b.secondary.textDisabled, border: b.secondary.border };
    case 'tertiary': return { fill: b.tertiary.fill, fillHover: b.tertiary.fillHover, fillActive: b.tertiary.fillActive, fillDisabled: b.tertiary.fillDisabled, text: b.tertiary.text, textDisabled: b.tertiary.textDisabled };
    case 'ghost': return { fill: b.ghost.fill, fillHover: b.ghost.fillHover, fillActive: b.ghost.fillActive, fillDisabled: b.ghost.fillDisabled, text: b.ghost.text, textDisabled: b.ghost.textDisabled };
    case 'destructive': return { fill: b.destructive.fill, fillHover: b.destructive.fillHover, fillActive: b.destructive.fillActive, fillDisabled: b.primary.fillDisabled, text: b.destructive.text, textDisabled: b.primary.textDisabled };
    case 'success': return { fill: colors.accent, fillHover: colors.accentHover, fillActive: colors.accentActive, fillDisabled: colors.border.medium, text: colors.white, textDisabled: colors.text.disabled };
    case 'outline': return { fill: 'transparent', fillHover: colors.bg.secondary, fillActive: colors.bg.tertiary, fillDisabled: 'transparent', text: colors.text.primary, textDisabled: colors.text.disabled, border: colors.border.medium };
    default: return b.primary;
  }
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  style,
  onPress,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const colors = useColors();
  const spacing = useSpacing();
  const radii = useRadii();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const variantColors = getButtonColors(variant, colors);
  const config = SIZE_CONFIG[size];

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      damping: 15,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: 12,
      stiffness: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        width: fullWidth ? '100%' : undefined,
        alignSelf: fullWidth ? 'stretch' : undefined,
      }}
    >
      <Pressable
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityLabel={accessibilityLabel || (typeof children === 'string' ? children : undefined)}
        accessibilityHint={accessibilityHint}
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || loading }}
        style={({ pressed }) => [
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: config.gap,
            paddingHorizontal: spacing[config.px],
            paddingVertical: spacing[config.py],
            height: config.height,
            borderRadius: radii[config.borderRadius],
            backgroundColor: disabled ? variantColors.fillDisabled : pressed ? variantColors.fillHover : variantColors.fill,
            borderWidth: variant === 'secondary' || variant === 'outline' ? 1.5 : 0,
            borderColor: variant === 'secondary' ? (variantColors as any).border : variant === 'outline' ? (variantColors as any).border : 'transparent',
            opacity: pressed && !disabled ? 0.9 : 1,
            width: fullWidth ? '100%' : undefined,
            minWidth: fullWidth ? undefined : undefined,
          },
          style as any,
        ]}
      >
        {loading ? (
          <ActivityIndicator size={size === 'sm' ? 'small' : 'small'} color={variantColors.text} />
        ) : (
          <>
            {leftIcon}
            {typeof children === 'string' || typeof children === 'number' ? (
              <AnimatedText
                style={{
                  fontSize: config.fontSize,
                  lineHeight: config.fontSize * 1.4,
                  fontWeight: '600',
                  letterSpacing: 0.2,
                  color: disabled ? variantColors.textDisabled : variantColors.text,
                }}
                numberOfLines={1}
              >
                {children}
              </AnimatedText>
            ) : (
              children
            )}
            {rightIcon}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
};

Button.displayName = 'Button';

const AnimatedText = Animated.Text;

export type { ButtonVariant, ButtonSize, ButtonProps };