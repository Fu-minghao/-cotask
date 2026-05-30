import type { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt.js'

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ code: -1, message: '未登录', data: null })
    return
  }

  try {
    const payload = verifyAccessToken(header.slice(7))
    req.userId = payload.userId
    next()
  } catch {
    res.status(401).json({ code: -1, message: 'Token 已过期', data: null })
  }
}
