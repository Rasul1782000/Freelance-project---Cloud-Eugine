import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, StyleProp, ViewStyle } from 'react-native';
import { useColors, useRadii } from '@theme';

type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  variant?: ToastVariant;
  title: string;
  message?: string;
  icon?: React.ReactNode;
  visible: boolean;
  onDismiss?: () => void;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  position?: 'top' | 'bottom';
  action?: { label: string; onPress: () => void };
}

const VARIANT_STYLES: Record<ToastVariant, { bg: string; text: string; border: string }> = {
  success: { bg: '#DCFCE7', text: '#15803D', border: '#BBF7D0' },
  error: { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' },
  warning: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
  info: { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' },
};

export const Toast: React.FC<ToastProps> = ({
  variant = 'info',
  title,
  message,
  icon,
  visible,
  onDismiss,
  duration = 3000,
  style,
  position = 'top',
  action,
}) => {
  const colors = useColors();
  const radii = useRadii();
  const translateY = useRef(new Animated.Value(position === 'top' ? -100 : 100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 15,
          stiffness: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      if (duration > 0) {
        const timer = setTimeout(dismissToast, duration);
        return () => clearTimeout(timer);
      }
    }
  }, [visible]);

  const dismissToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: position === 'top' ? -100 : 100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss?.());
  };

  if (!visible) return null;

  const variantStyle = VARIANT_STYLES[variant];

  return (
    <Animated.View
      style={[{
        position: 'absolute',
        top: position === 'top' ? 60 : undefined,
        bottom: position === 'bottom' ? 24 : undefined,
        left: 16,
        right: 16,
        backgroundColor: variantStyle.bg,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: variantStyle.border,
        paddingVertical: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        zIndex: 1700,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 10,
        transform: [{ translateY }],
        opacity: opacityAnim,
      }, style as any]}
    >
      {icon && <View style={{ flexShrink: 0 }}>{icon}</View>}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: variantStyle.text }}>{title}</Text>
        {message && (
          <Text style={{ fontSize: 13, color: variantStyle.text, marginTop: 2, opacity: 0.8 }}>{message}</Text>
        )}
      </View>
      {action && (
        <Pressable onPress={() => { action.onPress(); dismissToast(); }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: variantStyle.text }}>{action.label}</Text>
        </Pressable>
      )}
      {onDismiss && !action && (
        <Pressable onPress={dismissToast} style={{ padding: 4 }}>
          <Text style={{ fontSize: 16, color: variantStyle.text, opacity: 0.6 }}>✕</Text>
        </Pressable>
      )}
    </Animated.View>
  );
};