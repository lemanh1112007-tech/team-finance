import api from "./api";
import type { ApiResponse, AuthResponse, User } from "../types";

export const authService = {
  register: async (data: { name: string; email: string; password: string }) => {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/register", data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/login", data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get<ApiResponse<User>>("/users/me");
    return res.data;
  },
  updateProfile: async (data: { name: string }) => {
    const res = await api.put<ApiResponse<User>>("/users/me", data);
    return res.data;
  },
  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const res = await api.patch<ApiResponse<null>>("/users/me/password", data);
    return res.data;
  },
};
