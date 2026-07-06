import React from "react";
import { View, Text } from "react-native";
import { colors } from "../utils/theme";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep }) => {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24, paddingVertical: 16, gap: 12 }}>
      {steps.map((label, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        const stepNumber = index + 1;

        return (
          <React.Fragment key={label}>
            <View style={{ alignItems: "center", flex: 1 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: isCompleted || isCurrent ? colors.primary : colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: isCompleted || isCurrent ? colors.textInverse : colors.textTertiary,
                  }}
                >
                  {isCompleted ? "✓" : stepNumber}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 12,
                  marginTop: 4,
                  color: isCurrent ? colors.primary : colors.textTertiary,
                  fontWeight: isCurrent ? "600" : "400",
                }}
              >
                {label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor: isCompleted ? colors.primary : colors.border,
                  borderRadius: 1,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
};
