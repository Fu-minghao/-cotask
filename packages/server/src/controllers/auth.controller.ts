import type { Request, Response, NextFunction } from 'express'
import { authService } from '../services/auth.service.js'
import { success } from '../utils/response.js'
import { REFRESH_TOKEN_COOKIE_NAME } from '../config/constants.js'

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body)
      res.cookie(
        REFRESH_TOKEN_COOKIE_NAME,
        // Generate refresh token for new registrations too
        '',
        authService.getRefreshTokenCookieOptions(),
      )
      res.status(201).json(success(result))
    } catch (err) {
      next(err)
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body)
      res.cookie(
        REFRESH_TOKEN_COOKIE_NAME,
        '',
        authService.getRefreshTokenCookieOptions(),
      )
      res.json(success(result))
    } catch (err) {
      next(err)
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME]
      if (!token) {
        res.status(401).json({ code: -1, message: '未提供 refresh token', data: null })
        return
      }
      const result = await authService.refresh(token)
      res.json(success(result))
    } catch (err) {
      next(err)
    }
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getMe(req.userId)
      res.json(success(user))
    } catch (err) {
      next(err)
    }
  },
}
