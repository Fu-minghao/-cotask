import type { Request, Response, NextFunction } from 'express'
import { Prisma } from '@prisma/client'
import { error } from '../utils/response.js'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(error(err.message))
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        res.status(409).json(error('数据已存在'))
        return
      case 'P2025':
        res.status(404).json(error('记录不存在'))
        return
      case 'P2003':
        res.status(400).json(error('关联数据不存在'))
        return
      default:
        res.status(500).json(error('数据库异常'))
        return
    }
  }

  if (err instanceof Prisma.PrismaClientUnknownRequestError ||
      err instanceof Prisma.PrismaClientRustPanicError ||
      err instanceof Prisma.PrismaClientInitializationError ||
      err instanceof Prisma.PrismaClientValidationError) {
    console.error('Prisma error:', err)
    res.status(500).json(error('数据库异常'))
    return
  }

  console.error('Unexpected error:', err)
  res.status(500).json(error('服务器内部错误'))
}
