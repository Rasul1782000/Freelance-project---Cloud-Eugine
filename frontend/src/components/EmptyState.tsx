import React from "react";
import { View, Text } from "react-native";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { colors } from "../utils/theme";

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingVertical: 64 }}>
      <View style={{ alignItems: "center", gap: 16 }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: colors.primaryBg,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Icon name={icon} size={36} color={colors.primaryLight} />
        </View>
        <View style={{ alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, textAlign: "center" }}>
            {title}
          </Text>
          {subtitle && (
            <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20 }}>
              {subtitle}
            </Text>
          )}
        </View>
        {actionLabel && onAction && (
          <Button title={actionLabel} onPress={onAction} size="md" />
        )}
      </View>
    </View>
  );
};
