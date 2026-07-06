import React from "react";
import { View, Text } from "react-native";
import { getStatusColor, getStatusBg, getStatusLabel } from "../utils/helpers";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = "sm" }) => {
  const bgColor = getStatusBg(status);
  const textColor = getStatusColor(status);
  const dotSize = size === "sm" ? 6 : 8;

  return (
    <View
      style={{
        backgroundColor: bgColor,
        borderRadius: 9999,
        paddingHorizontal: size === "sm" ? 8 : 12,
        paddingVertical: 4,
        alignSelf: "flex-start",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <View
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: textColor,
          }}
        />
        <Text
          style={{
            color: textColor,
            fontSize: size === "sm" ? 12 : 14,
            fontWeight: "600",
            textTransform: "capitalize",
          }}
        >
          {getStatusLabel(status)}
        </Text>
      </View>
    </View>
  );
};
