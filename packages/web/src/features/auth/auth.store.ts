import { create } from 'zustand'
import type { User, RegisterInput, LoginInput } from '@cotask/shared'
import { authApi } from './auth.api'

interface AuthState {
  user: User | null
  accessToken: string | null
  isLoading: boolean
  login: (data: LoginInput) => Promise<void>
  register: (data: RegisterInput) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  isLoading: false,

  login: async (data) => {
    const res = await authApi.login(data)
    const result = res.data.data!
    localStorage.setItem('accessToken', result.accessToken)
    set({ user: result.user, accessToken: result.accessToken })
  },

  register: async (data) => {
    const res = await authApi.register(data)
    const result = res.data.data!
    localStorage.setItem('accessToken', result.accessToken)
    set({ user: result.user, accessToken: result.accessToken })
  },

  logout: () => {
    localStorage.removeItem('accessToken')
    set({ user: null, accessToken: null })
  },

  fetchMe: async () => {
    set({ isLoading: true })
    try {
      const res = await authApi.me()
      set({ user: res.data.data!, isLoading: false })
    } catch {
      localStorage.removeItem('accessToken')
      set({ user: null, accessToken: null, isLoading: false })
    }
  },
}))
