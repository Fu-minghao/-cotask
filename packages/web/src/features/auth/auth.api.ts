import api from '@/lib/api'
import type { RegisterInput, LoginInput, AuthResponse, User, UpdateProfileInput, ApiResponse } from '@cotask/shared'

export const authApi = {
  register: (data: RegisterInput) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data),

  login: (data: LoginInput) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me'),

  refresh: () =>
    api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh'),

  updateProfile: (data: UpdateProfileInput) =>
    api.patch<ApiResponse<User>>('/auth/profile', data),
}
