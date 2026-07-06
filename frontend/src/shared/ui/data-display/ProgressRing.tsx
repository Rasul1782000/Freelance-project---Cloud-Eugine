import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleProp, ViewStyle } from 'react-native';
import { useColors, useTypography, useMotion } from '@theme';

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'primary' | 'success' | 'warning' | 'neutral';
  showLabel?: boolean;
  label?: string;
  value?: string;
  animate?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const VARIANT_COLORS = {
  primary: '#4ADE80',
  success: '#15803D',
  warning: '#F59E0B',
  neutral: '#E0E0E0',
};

const VARIANT_BG = {
  primary: '#E8F5E9',
  success: '#E8F5E9',
  warning: '#FFF8E1',
  neutral: '#F5F5F5',
};

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 64,
  strokeWidth = 6,
  variant = 'primary',
  showLabel = true,
  label,
  value,
  animate = true,
  style,
  accessibilityLabel,
}) => {
  const colors = useColors();
  const motion = useMotion();
  const animatedProgress = useRef(new Animated.Value(animate ? 0 : progress)).current;

  useEffect(() => {
    if (animate) {
      Animated.timing(animatedProgress, {
        toValue: progress,
        duration: motion.duration.slower,
        easing: Animated.AnimationSpring,
        useNativeDriver: false,
      }).start();
    } else {
      animatedProgress.setValue(progress);
    }
  }, [progress, animate]);

  const clampedProgress = Math.min(1, Math.max(0, progress));
  const percentage = Math.round(clampedProgress * 100);
  const halfSize = size / 2;
  const innerSize = size - strokeWidth * 2;
  const halfInner = innerSize / 2;
  const rotateDeg = clampedProgress * 360;

  const accentColor = variant === 'primary' ? colors.accent : VARIANT_COLORS[variant];
  const bgColor = VARIANT_BG[variant];

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style as any]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor, alignItems: 'center', justifyContent: 'center' }}>
        {clampedProgress < 1 && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: colors.border.light,
          }} />
        )}

        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
        }}>
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: size,
            height: size,
            borderRadius: size / 2,
            overflow: 'hidden',
          }}>
            <View style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: accentColor,
              transform: [{ rotate: `${rotateDeg}deg` }],
            }} />
          </View>
        </View>

        <View style={{
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
          backgroundColor: colors.bg.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {showLabel && (
            <>
              {value ? (
                <>
                  <Text style={{
                    fontSize: size * 0.18,
                    fontWeight: '700',
                    color: colors.text.primary,
                    fontFamily: 'SpaceMono_400Regular',
                    lineHeight: size * 0.22,
                  }}>
                    {value}
                  </Text>
                  {label && (
                    <Text style={{
                      fontSize: size * 0.1,
                      color: colors.text.secondary,
                      textAlign: 'center',
                      marginTop: 1,
                    }}>
                      {label}
                    </Text>
                  )}
                </>
              ) : (
                <Text style={{
                  fontSize: size * 0.2,
                  fontWeight: '700',
                  color: colors.text.primary,
                }}>
                  {percentage}%
                </Text>
              )}
            </>
          )}
        </View>
      </View>
    </View>
  );
};