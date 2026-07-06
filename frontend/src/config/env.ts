import Constants from "expo-constants";
import { Platform } from "react-native";

const getEnvVar = (key: string, fallback: string): string => {
  return Constants.expoConfig?.extra?.[key] ?? fallback;
};

export const config = {
  api: {
    get baseUrl(): string {
      if (__DEV__) {
        return Platform.select({
          android: getEnvVar("EXPO_PUBLIC_API_URL", "http://10.0.2.2:3000"),
          ios: getEnvVar("EXPO_PUBLIC_API_URL", "http://localhost:3000"),
          default: getEnvVar("EXPO_PUBLIC_API_URL", "http://localhost:3000"),
        });
      }
      const prodUrl = getEnvVar("EXPO_PUBLIC_API_URL", "https://api.expertmarketplace.com");
      return prodUrl.startsWith("http://") ? prodUrl.replace("http://", "https://") : prodUrl;
    },
    timeout: parseInt(getEnvVar("EXPO_PUBLIC_API_TIMEOUT", "15000"), 10),
  },
  stripe: {
    publishableKey: getEnvVar("EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY", ""),
  },
  features: {
    payments: getEnvVar("EXPO_PUBLIC_ENABLE_PAYMENTS", "true") === "true",
    notifications: getEnvVar("EXPO_PUBLIC_ENABLE_NOTIFICATIONS", "true") === "true",
  },
} as const;
