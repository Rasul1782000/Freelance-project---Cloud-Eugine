import React, { useState, useRef } from 'react';
import { View, TextInput, Pressable, Text, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { useColors, useSpacing, useRadii } from '@theme';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  disabled?: boolean;
  required?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'decimal-pad' | 'url';
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  onBlur?: () => void;
  onFocus?: () => void;
  maxLength?: number;
  inputStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helperText,
  leftIcon,
  rightIcon,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  required = false,
  autoCapitalize = 'none',
  autoCorrect = false,
  keyboardType = 'default',
  returnKeyType = 'done',
  onSubmitEditing,
  onBlur,
  onFocus,
  maxLength,
  inputStyle,
  containerStyle,
}) => {
  const colors = useColors();
  const spacing = useSpacing();
  const radii = useRadii();
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const borderColor = error
    ? colors.input.borderError
    : isFocused
      ? colors.input.borderFocus
      : colors.input.border;

  const handleFocus = () => { setIsFocused(true); onFocus?.(); };
  const handleBlur = () => { setIsFocused(false); onBlur?.(); };

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle as any]}>
      {label && (
        <Text style={{
          fontSize: 14, lineHeight: 20, fontWeight: '500',
          color: colors.input.label, marginBottom: spacing[2],
        }}>
          {label}{required ? ' *' : ''}
        </Text>
      )}

      <View style={{
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: disabled ? colors.bg.tertiary : colors.input.bg,
        borderWidth: 1.5, borderColor,
        borderRadius: radii.md, paddingHorizontal: spacing[3],
        minHeight: multiline ? numberOfLines * 22 + spacing[3] * 2 : 48,
        opacity: disabled ? 0.5 : 1,
      }}>
        {leftIcon && <View style={{ marginRight: spacing[2] }}>{leftIcon}</View>}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.input.placeholder}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={!disabled}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={handleFocus}
          onBlur={handleBlur}
          maxLength={maxLength}
          style={[{
            flex: 1, fontSize: 16, lineHeight: 22,
            color: colors.input.text,
            paddingVertical: spacing[2],
            textAlignVertical: multiline ? 'top' : 'center',
          }, inputStyle]}
        />

        {rightIcon && <View style={{ marginLeft: spacing[2] }}>{rightIcon}</View>}

        {secureTextEntry && !rightIcon && (
          <Pressable onPress={() => setIsPasswordVisible(prev => !prev)} style={{ marginLeft: spacing[2] }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.accent, letterSpacing: 1 }}>
              {isPasswordVisible ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        )}
      </View>

      {(error || helperText) && (
        <Text style={{
          fontSize: 12, lineHeight: 16, marginTop: spacing[1], marginLeft: spacing[1],
          color: error ? colors.input.errorText : colors.text.tertiary,
        }}>
          {error || helperText}
        </Text>
      )}
    </View>
  );
};