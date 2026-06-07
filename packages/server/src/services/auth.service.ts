import { prisma } from '../config/database.js'
import { hashPassword, comparePassword } from '../utils/password.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js'
import { AppError } from '../middleware/error.middleware.js'
import type { RegisterInput, LoginInput, AuthResponse, User, UpdateProfileInput } from '@cotask/shared'

export const authService = {
  async register(data: RegisterInput): Promise<AuthResponse> {
    const existing = await prisma.user.findUnique({ where: { email: data.email } })
    if (existing) {
      throw new AppError(409, '该邮箱已注册')
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await hashPassword(data.password),
        school: data.school ?? null,
      },
    })

    const tokenPayload = { userId: user.id, email: user.email }
    return {
      user: formatUser(user),
      accessToken: signAccessToken(tokenPayload),
      refreshToken: signRefreshToken(tokenPayload),
    }
  },

  async login(data: LoginInput): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({ where: { email: data.email } })
    if (!user) {
      throw new AppError(401, '邮箱或密码错误')
    }

    const valid = await comparePassword(data.password, user.passwordHash)
    if (!valid) {
      throw new AppError(401, '邮箱或密码错误')
    }

    const tokenPayload = { userId: user.id, email: user.email }
    return {
      user: formatUser(user),
      accessToken: signAccessToken(tokenPayload),
      refreshToken: signRefreshToken(tokenPayload),
    }
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; newRefreshToken: string }> {
    try {
      const payload = verifyRefreshToken(refreshToken)

      // Verify user still exists in database
      const user = await prisma.user.findUnique({ where: { id: payload.userId } })
      if (!user) {
        throw new AppError(401, '用户不存在')
      }

      const tokenPayload = { userId: payload.userId, email: payload.email }
      return {
        accessToken: signAccessToken(tokenPayload),
        newRefreshToken: signRefreshToken(tokenPayload),
      }
    } catch (err) {
      if (err instanceof AppError) throw err
      throw new AppError(401, 'Refresh token 无效')
    }
  },

  async getMe(userId: string): Promise<User> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      throw new AppError(404, '用户不存在')
    }
    return formatUser(user)
  },

  async updateProfile(userId: string, data: UpdateProfileInput): Promise<User> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.avatar !== undefined && { avatar: data.avatar }),
        ...(data.gender !== undefined && { gender: data.gender }),
        ...(data.phone !== undefined && { phone: data.phone }),
      },
    })
    return formatUser(user)
  },

  getRefreshTokenCookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/auth',
    }
  },
}

function formatUser(user: {
  id: string
  name: string
  email: string
  avatar: string | null
  gender: string | null
  phone: string | null
  school: string | null
  skillTags: string[]
  createdAt: Date
  updatedAt: Date
}): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    gender: user.gender,
    phone: user.phone,
    school: user.school,
    skillTags: user.skillTags,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }
}
