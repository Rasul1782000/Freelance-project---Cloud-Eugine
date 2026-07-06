import React, { useEffect, useRef } from "react";
import { Animated } from "react-native";

export const AnimatedScreen: React.FC<{
  children: React.ReactNode;
  fadeIn?: boolean;
  slideUp?: boolean;
  duration?: number;
}> = ({ children, fadeIn = true, slideUp = true, duration = 400 }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(slideUp ? 30 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [duration, fadeIn, slideUp, opacity, translateY]);

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: fadeIn ? opacity : 1,
        transform: slideUp ? [{ translateY }] : [],
      }}
    >
      {children}
    </Animated.View>
  );
};
