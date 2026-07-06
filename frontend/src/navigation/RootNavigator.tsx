import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Icon } from "../components/Icon";
import { useAuthStore } from "../store/authStore";
import { ToastProvider } from "../components/Toast";
import { colors } from "../utils/theme";
import AuthNavigator from "./AuthNavigator";
import SeekerNavigator from "./SeekerNavigator";
import ExpertNavigator from "./ExpertNavigator";
import AdminNavigator from "./AdminNavigator";

const LoadingScreen = () => (
  <View style={{ flex: 1, backgroundColor: colors.background }}>
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: "rgba(255,255,255,0.15)",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Icon name="Briefcase" size={40} color={colors.textInverse} />
      </View>
      <Text
        style={{
          fontSize: 30,
          color: colors.textInverse,
          fontWeight: "800",
          letterSpacing: -1,
        }}
      >
        ExpertHub
      </Text>
      <ActivityIndicator size="large" color={colors.textInverse} style={{ marginTop: 24 }} />
    </LinearGradient>
  </View>
);

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  const getNavigator = () => {
    if (!isAuthenticated) return AuthNavigator;
    switch (user?.role) {
      case "EXPERT": return ExpertNavigator;
      case "ADMIN": return AdminNavigator;
      default: return SeekerNavigator;
    }
  };

  const Navigator = getNavigator();

  return (
    <ToastProvider>
      <NavigationContainer>
        <Navigator />
      </NavigationContainer>
    </ToastProvider>
  );
};
