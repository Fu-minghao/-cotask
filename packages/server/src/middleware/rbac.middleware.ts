import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../config/database.js'
import { Role } from '@cotask/shared'

export function requireRole(...roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId ?? req.params.id
      if (!projectId) {
        res.status(400).json({ code: -1, message: '缺少项目 ID', data: null })
        return
      }

      const member = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: { projectId, userId: req.userId },
        },
      })

      if (!member) {
        res.status(403).json({ code: -1, message: '不是项目成员', data: null })
        return
      }

      if (!roles.includes(member.role as Role)) {
        res.status(403).json({ code: -1, message: '权限不足', data: null })
        return
      }

      next()
    } catch (err) {
      next(err)
    }
  }
}

export function requireMember() {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId ?? req.params.id
      if (!projectId) {
        res.status(400).json({ code: -1, message: '缺少项目 ID', data: null })
        return
      }

      const member = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: { projectId, userId: req.userId },
        },
      })

      if (!member) {
        res.status(403).json({ code: -1, message: '不是项目成员', data: null })
        return
      }

      next()
    } catch (err) {
      next(err)
    }
  }
}
