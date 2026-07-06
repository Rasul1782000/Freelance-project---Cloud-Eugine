import React from "react";
import { View, Text, Image } from "react-native";
import { colors } from "../utils/theme";

interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
}

const sizeMap: Record<string, number> = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 56,
  xl: 72,
  "2xl": 96,
};

const formatFontSize: Record<string, number> = {
  xs: 8,
  sm: 11,
  md: 15,
  lg: 20,
  xl: 24,
  "2xl": 32,
};

const bgColors = ["#7C3AED", "#EC4899", "#10B981", "#F59E0B", "#3B82F6", "#EF4444", "#8B5CF6", "#F97316"];

export const Avatar: React.FC<AvatarProps> = ({ name, uri, size = "md" }) => {
  const dimension = sizeMap[size];
  const fontSize = formatFontSize[size];
  const colorIndex = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % bgColors.length;
  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <View
      style={{
        width: dimension,
        height: dimension,
        borderRadius: dimension / 2,
        backgroundColor: bgColors[colorIndex],
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: dimension, height: dimension }} />
      ) : (
        <Text style={{ color: colors.textInverse, fontWeight: "700", fontSize }}>
          {initials}
        </Text>
      )}
    </View>
  );
};
