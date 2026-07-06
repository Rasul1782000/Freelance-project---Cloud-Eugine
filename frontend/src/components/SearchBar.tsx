import React, { useRef, useState } from "react";
import { Animated, TextInput, View, Pressable } from "react-native";
import { Icon } from "./Icon";
import { colors } from "../utils/theme";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  placeholder = "Search...",
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: focused ? colors.primary : colors.border,
        shadowColor: focused ? colors.primaryLight : colors.borderDark,
        shadowOffset: { width: 0, height: focused ? 4 : 1 },
        shadowOpacity: focused ? 0.2 : 0.05,
        shadowRadius: focused ? 8 : 2,
        elevation: focused ? 4 : 1,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 48, gap: 8 }}>
        <Icon name="Search" size={18} color={focused ? colors.primary : colors.textTertiary} />
        <TextInput
          style={{ flex: 1, fontSize: 15, color: colors.text, padding: 0 }}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          returnKeyType="search"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {value.length > 0 && (
          <Pressable onPress={() => onChangeText("")} style={{ padding: 4 }}>
            <Icon name="X" size={16} color={colors.textTertiary} />
          </Pressable>
        )}
      </View>
    </View>
  );
};
