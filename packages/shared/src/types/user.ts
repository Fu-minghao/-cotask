export interface User {
  id: string
  name: string
  email: string
  avatar: string | null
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
