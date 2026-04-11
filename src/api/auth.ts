import { apiClient } from "./client";

import type {
  ChangePasswordRequest,
  LoginRequest,
  MerchantAccount,
  RegisterRequest,
} from "@/types";

interface AuthTokenDto {
  accessToken?: string;
  expiresInSeconds?: number;
  token?: string;
  account?: MerchantAccount;
}

export const authApi = {
  async register(payload: RegisterRequest) {
    const response = await apiClient
      .post<AuthTokenDto>("/merchant/register", {
        email: payload.email,
        password: payload.password,
        company: payload.company,
      })
      .then((r) => r.data);

    return {
      accessToken: response.accessToken ?? response.token ?? "",
      expiresInSeconds: response.expiresInSeconds,
      account: response.account,
    };
  },

  async login(payload: LoginRequest) {
    const response = await apiClient.post<AuthTokenDto>("/merchant/login", payload).then((r) => r.data);

    return {
      accessToken: response.accessToken ?? response.token ?? "",
      expiresInSeconds: response.expiresInSeconds,
      account: response.account,
    };
  },

  changePassword(payload: ChangePasswordRequest) {
    return apiClient.post<void>("/merchant/pass", payload).then(() => undefined);
  },

  logout() {
    return apiClient.post<void>("/merchant/logout").then(() => undefined);
  },

  account() {
    return apiClient.get<MerchantAccount>("/merchant/account").then((r) => r.data);
  },
};
