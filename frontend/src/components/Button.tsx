import React from "react";
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { colors } from "../utils/theme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "solid" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg" | "xl";
  disabled?: boolean;
  loading?: boolean;
  style?: any;
  textStyle?: any;
}

const sizeStyles: Record<string, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 36, paddingHorizontal: 16, fontSize: 13 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 14 },
  lg: { height: 52, paddingHorizontal: 24, fontSize: 16 },
  xl: { height: 56, paddingHorizontal: 28, fontSize: 18 },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "solid",
  size = "lg",
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const sizeStyle = sizeStyles[size];

  const isSolid = variant === "solid";
  const isOutline = variant === "outline";

  const bgColor = isSolid ? colors.primary : "transparent";
  const borderColor = isOutline ? colors.primary : "transparent";
  const textColor = isSolid ? colors.textInverse : isOutline ? colors.primary : colors.primary;
  const opacity = disabled || loading ? 0.5 : 1;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        {
          height: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: 12,
          backgroundColor: bgColor,
          borderWidth: isOutline ? 1.5 : 0,
          borderColor: borderColor,
          justifyContent: "center",
          alignItems: "center",
          opacity,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text
          style={[
            {
              fontSize: sizeStyle.fontSize,
              fontWeight: "700",
              color: textColor,
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};
