import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import { colors } from "../utils/theme";

interface ProgressBarProps {
  value: number;
  maxValue?: number;
  height?: number;
  color?: string;
  trackColor?: string;
  duration?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  maxValue = 100,
  height = 6,
  color = colors.primary,
  trackColor = colors.border,
  duration = 800,
}) => {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: (value / maxValue) * 100,
      duration,
      useNativeDriver: false,
    }).start();
  }, [value, maxValue, duration, widthAnim]);

  return (
    <View
      style={{
        backgroundColor: trackColor,
        borderRadius: 9999,
        height,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <Animated.View
        style={{
          height: "100%",
          borderRadius: height / 2,
          backgroundColor: color,
          width: widthAnim.interpolate({
            inputRange: [0, 100],
            outputRange: ["0%", "100%"],
          }),
        }}
      />
    </View>
  );
};
