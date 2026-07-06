import React from "react";
import { View, Text } from "react-native";
import { colors } from "../utils/theme";

interface StatCardProps {
  label: string;
  value: string | number;
  accentColor?: string;
  style?: any;
  subValue?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  accentColor = colors.primary,
  style,
  subValue,
}) => {
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          borderLeftWidth: 3,
          borderLeftColor: accentColor,
          shadowColor: colors.borderDark,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        },
        style,
      ]}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: accentColor }}>
          {value}
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary }}>{label}</Text>
        {subValue && (
          <Text style={{ fontSize: 12, color: colors.textTertiary, marginTop: 2 }}>{subValue}</Text>
        )}
      </View>
    </View>
  );
};
