import React, { useEffect, useRef, useState, useCallback } from "react";
import { Animated, View, Text } from "react-native";
import { Icon } from "./Icon";
import { colors } from "../utils/theme";

type ToastType = "success" | "error" | "info" | "warning";

interface ToastMessage {
  type: ToastType;
  title: string;
  message?: string;
}

const toastConfig: Record<ToastType, { icon: string; bg: string; borderColor: string }> = {
  success: { icon: "CheckCircle", bg: colors.successBg, borderColor: colors.success },
  error: { icon: "AlertCircle", bg: colors.errorBg, borderColor: colors.error },
  info: { icon: "Info", bg: colors.infoBg, borderColor: colors.info },
  warning: { icon: "AlertTriangle", bg: colors.warningBg, borderColor: colors.warning },
};

let showToastFn: ((toast: ToastMessage) => void) | null = null;

export const showToast = (toast: ToastMessage) => {
  showToastFn?.(toast);
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -100, duration: 200, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setToast(null));
  }, [translateY, opacity]);

  useEffect(() => {
    showToastFn = (t: ToastMessage) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(t);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0, damping: 15, stiffness: 150, useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1, duration: 200, useNativeDriver: true,
        }),
      ]).start();
      timerRef.current = setTimeout(hideToast, 3000);
    };
    return () => {
      showToastFn = null;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [translateY, opacity, hideToast]);

  return (
    <View style={{ flex: 1 }}>
      {children}
      {toast && (
        <Animated.View
          style={{
            position: "absolute",
            top: 50,
            left: 16,
            right: 16,
            zIndex: 9999,
            transform: [{ translateY }],
            opacity,
          }}
        >
          <View
            style={{
              backgroundColor: toastConfig[toast.type].bg,
              borderRadius: 12,
              padding: 16,
              borderLeftWidth: 4,
              borderLeftColor: toastConfig[toast.type].borderColor,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Icon
                name={toastConfig[toast.type].icon}
                size={20}
                color={toastConfig[toast.type].borderColor}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.text }}>
                  {toast.title}
                </Text>
                {toast.message && (
                  <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                    {toast.message}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
};
