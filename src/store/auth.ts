import { create } from "zustand";
import { persist } from "zustand/middleware";

import { authApi } from "@/api/auth";
import { tokenStorage } from "@/api/client";

import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  MerchantAccount,
  RegisterRequest,
} from "@/types";

interface AuthState {
  account: MerchantAccount | null;
  token: string | null;
  isInitialized: boolean;

  login: (payload: LoginRequest) => Promise<AuthResponse>;
  register: (payload: RegisterRequest) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  changePassword: (payload: ChangePasswordRequest) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      account: null,
      token: null,
      isInitialized: false,

      async login(payload) {
        const response = await authApi.login(payload);
        tokenStorage.set(response.accessToken);
        let account = response.account ?? null;
        try {
          account ??= await authApi.account();
        } catch {

        }
        set({ token: response.accessToken, account, isInitialized: true });
        return { token: response.accessToken, account };
      },

      async register(payload) {
        const response = await authApi.register(payload);
        tokenStorage.set(response.accessToken);
        let account = response.account ?? null;
        try {
          account ??= await authApi.account();
        } catch {

        }
        set({ token: response.accessToken, account, isInitialized: true });
        return { token: response.accessToken, account };
      },

      async logout() {
        try {
          await authApi.logout();
        } catch {

        }
        tokenStorage.clear();
        set({ token: null, account: null });
      },

      async refreshAccount() {
        if (!get().token) {
          set({ isInitialized: true });
          return;
        }
        try {
          const account = await authApi.account();
          set({ account, isInitialized: true });
        } catch {
          tokenStorage.clear();
          set({ token: null, account: null, isInitialized: true });
        }
      },

      async changePassword(payload) {
        await authApi.changePassword(payload);
      },
    }),
    {
      name: "crydera.auth",
      partialize: (state) => ({ token: state.token, account: state.account }),
      onRehydrateStorage: () => (state) => {

        if (state?.token) tokenStorage.set(state.token);
      },
    },
  ),
);
