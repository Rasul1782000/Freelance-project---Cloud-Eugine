import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { User, AuthTokens } from "../types";
import { authService } from "../services/endpoints";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  tokens: AuthTokens | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; name: string; role?: string; accessCode?: string }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  tokens: null,

  login: async (email: string, password: string) => {
    const res = await authService.login({ email, password });
    const data = res.data?.data;
    if (!data?.user || !data?.accessToken || !data?.refreshToken) {
      throw new Error("Invalid login response");
    }
    const { user, accessToken, refreshToken } = data;
    await SecureStore.setItemAsync("accessToken", accessToken);
    await SecureStore.setItemAsync("refreshToken", refreshToken);
    set({ user, tokens: { accessToken, refreshToken }, isAuthenticated: true });
  },

  register: async (data) => {
    const res = await authService.register(data);
    const responseData = res.data?.data;
    if (!responseData?.user || !responseData?.accessToken || !responseData?.refreshToken) {
      throw new Error("Invalid registration response");
    }
    const { user, accessToken, refreshToken } = responseData;
    await SecureStore.setItemAsync("accessToken", accessToken);
    await SecureStore.setItemAsync("refreshToken", refreshToken);
    set({ user, tokens: { accessToken, refreshToken }, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("accessToken");
    await SecureStore.deleteItemAsync("refreshToken");
    set({ user: null, tokens: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      if (accessToken) {
        const res = await authService.getMe();
        const userData = res.data?.data;
        if (userData) {
          set({
            user: userData,
            tokens: { accessToken, refreshToken: refreshToken || "" },
            isAuthenticated: true,
            isLoading: false,
          });
        } else {
          set({ isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    } catch {
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      set({ user: null, tokens: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user: User) => set({ user }),
}));
