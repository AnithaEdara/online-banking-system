import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { AuthResponse, MessageResponse, UserDto } from '../types/api'

export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

export const authService = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>(API_ROUTES.AUTH.LOGIN, payload),

  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse>(API_ROUTES.AUTH.REGISTER, payload),

  logout: () => apiClient.post(API_ROUTES.AUTH.LOGOUT),

  forgotPassword: (email: string) =>
    apiClient.post<MessageResponse>(API_ROUTES.AUTH.FORGOT_PASSWORD, { email }),

  resetPassword: (token: string, newPassword: string) =>
    apiClient.post<MessageResponse>(API_ROUTES.AUTH.RESET_PASSWORD, { token, newPassword }),

  verifyEmail: (token: string) =>
    apiClient.post(API_ROUTES.AUTH.VERIFY_EMAIL, { token }),

  resendVerification: () =>
    apiClient.post(API_ROUTES.AUTH.RESEND_VERIFICATION),
}

export const userService = {
  getMe: () => apiClient.get<UserDto>(API_ROUTES.USERS.ME),
  updateProfile: (payload: { firstName?: string; lastName?: string; phone?: string }) =>
    apiClient.put<UserDto>(API_ROUTES.USERS.ME, payload),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.put(API_ROUTES.USERS.PASSWORD, { currentPassword, newPassword }),
  uploadAvatar: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return apiClient.post<UserDto>(API_ROUTES.USERS.AVATAR, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
