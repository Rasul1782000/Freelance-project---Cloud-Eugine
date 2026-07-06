import React, { useEffect, useRef, useState } from "react";
import { Animated, Text } from "react-native";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  fontWeight?: any;
  color?: string;
  decimals?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1000,
  prefix = "",
  suffix = "",
  fontSize = 24,
  fontWeight = "700",
  color = "#111827",
  decimals = 0,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [rendered, setRendered] = useState("0");

  useEffect(() => {
    animatedValue.setValue(0);
    const listener = animatedValue.addListener(({ value: v }) => {
      setRendered(v.toFixed(decimals));
    });
    Animated.timing(animatedValue, {
      toValue: value,
      duration,
      useNativeDriver: false,
    }).start();
    return () => animatedValue.removeListener(listener);
  }, [value, duration, decimals, animatedValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setRendered(value.toFixed(decimals));
    }, duration);
    return () => clearTimeout(timeout);
  }, [value, duration, decimals]);

  return (
    <Text style={{ fontSize, fontWeight, color }}>
      {prefix}{rendered}{suffix}
    </Text>
  );
};
