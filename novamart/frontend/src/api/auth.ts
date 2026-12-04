import { apiClient } from "./client";
import type { AuthResponse, LoginPayload, SignupPayload, User } from "@/types";

// Maps 1:1 to backend/routes/auth_routes.py.
export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>("/auth/login", payload).then((r) => r.data),

  signup: (payload: SignupPayload) =>
    apiClient.post<AuthResponse>("/auth/signup", payload).then((r) => r.data),

  me: () => apiClient.get<User>("/auth/me").then((r) => r.data),

  forgotPassword: (email: string) =>
    apiClient.post("/auth/forgot-password", null, { params: { email } }).then((r) => r.data),
};
