export interface User {
  id: string
  name: string
  email: string
  avatar: string | null
  gender: string | null
  phone: string | null
  school: string | null
  skillTags: string[]
  createdAt: string
  updatedAt: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  school?: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface UpdateProfileInput {
  name?: string
  avatar?: string
  gender?: string
  phone?: string
}
