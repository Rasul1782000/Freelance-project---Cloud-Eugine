import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Icon } from "./Icon";
import { colors } from "../utils/theme";

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  height?: number;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export const GradientHeader: React.FC<GradientHeaderProps> = ({
  title,
  subtitle,
  height = 220,
  onBack,
  rightElement,
}) => {
  return (
    <View style={{ height, overflow: "hidden" }}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          justifyContent: "flex-end",
          paddingHorizontal: 24,
          paddingBottom: 32,
        }}
      >
        {onBack && (
          <Pressable
            onPress={onBack}
            style={{
              position: "absolute",
              top: 48,
              left: 16,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.2)",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon name="ArrowLeft" size={22} color={colors.textInverse} />
          </Pressable>
        )}
        {rightElement && (
          <View style={{ position: "absolute", top: 48, right: 16 }}>
            {rightElement}
          </View>
        )}
        <View>
          <Text
            style={{
              fontSize: 30,
              color: colors.textInverse,
              fontWeight: "700",
              letterSpacing: -0.5,
            }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
              {subtitle}
            </Text>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};
