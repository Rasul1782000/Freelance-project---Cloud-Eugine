import React from "react";
import { View, Text, TextInput } from "react-native";
import { colors } from "../utils/theme";

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  error?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  style?: any;
  onSubmitEditing?: () => void;
  returnKeyType?: "default" | "go" | "google" | "join" | "next" | "route" | "search" | "send" | "yahoo" | "done" | "emergency-call";
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  error,
  keyboardType = "default",
  autoCapitalize = "none",
  style,
  onSubmitEditing,
  returnKeyType,
}) => {
  return (
    <View style={style}>
      {label && (
        <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text700, marginBottom: 4 }}>
          {label}
        </Text>
      )}
      <View
        style={{
          borderWidth: 1,
          borderColor: error ? colors.error : colors.border,
          borderRadius: 12,
          backgroundColor: colors.surface,
          height: multiline ? 100 : 48,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            fontSize: 14,
            color: colors.text,
            paddingHorizontal: 12,
            paddingVertical: multiline ? 12 : 0,
            textAlignVertical: multiline ? "top" : "center",
          }}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
        />
      </View>
      {error && (
        <Text style={{ fontSize: 12, color: colors.error, marginTop: 4 }}>{error}</Text>
      )}
    </View>
  );
};
