import { create } from 'zustand'
import type { User, RegisterInput, LoginInput, UpdateProfileInput } from '@cotask/shared'
import { authApi } from './auth.api'
import { disconnectSocket } from '@/lib/socket'

interface AuthState {
  user: User | null
  accessToken: string | null
  isLoading: boolean
  isInitialized: boolean
  login: (data: LoginInput) => Promise<void>
  register: (data: RegisterInput) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
  updateProfile: (data: UpdateProfileInput) => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  isLoading: false,
  isInitialized: false,

  login: async (data) => {
    const res = await authApi.login(data)
    const result = res.data.data!
    localStorage.setItem('accessToken', result.accessToken)
    localStorage.setItem('userId', result.user.id)
    set({ user: result.user, accessToken: result.accessToken })
  },

  register: async (data) => {
    const res = await authApi.register(data)
    const result = res.data.data!
    localStorage.setItem('accessToken', result.accessToken)
    localStorage.setItem('userId', result.user.id)
    set({ user: result.user, accessToken: result.accessToken })
  },

  logout: () => {
    disconnectSocket()
    localStorage.removeItem('accessToken')
    localStorage.removeItem('userId')
    set({ user: null, accessToken: null })
  },

  fetchMe: async () => {
    set({ isLoading: true })
    try {
      const res = await authApi.me()
      const user = res.data.data!
      localStorage.setItem('userId', user.id)
      set({ user, isLoading: false, isInitialized: true })
    } catch {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('userId')
      set({ user: null, accessToken: null, isLoading: false, isInitialized: true })
    }
  },

  updateProfile: async (data) => {
    const res = await authApi.updateProfile(data)
    const user = res.data.data!
    set({ user })
  },
}))
