import React, { useRef, useEffect } from 'react';
import { View, Animated, StyleProp, ViewStyle } from 'react-native';
import { useColors, useRadii } from '@theme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: keyof ReturnType<typeof useRadii>;
  style?: StyleProp<ViewStyle>;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 'sm',
  style,
}) => {
  const colors = useColors();
  const radii = useRadii();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[{
        width: width as any,
        height,
        borderRadius: radii[borderRadius],
        backgroundColor: colors.border.light,
        opacity,
      }, style]}
    />
  );
};

export const SkeletonCard: React.FC<{ lines?: number; style?: StyleProp<ViewStyle> }> = ({ lines = 3, style }) => {
  const colors = useColors();
  const radii = useRadii();

  return (
    <View style={[{
      backgroundColor: colors.bg.primary,
      borderRadius: radii.lg,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border.light,
      gap: 12,
    }, style as any]}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLoader key={i} width={i === lines - 1 ? '60%' : '100%'} height={14} />
      ))}
    </View>
  );
};