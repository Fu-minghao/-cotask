import { Router } from 'express'
import { z } from 'zod'
import { authController } from '../controllers/auth.controller.js'
import { auth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'

const router = Router()

const registerSchema = z.object({
  name: z.string().min(1, '姓名不能为空').max(50),
  email: z.string().email('邮箱格式不正确'),
  password: z
    .string()
    .min(8, '密码至少 8 位')
    .max(100)
    .regex(/[a-z]/, '密码必须包含小写字母')
    .regex(/[A-Z]/, '密码必须包含大写字母')
    .regex(/[0-9]/, '密码必须包含数字'),
  school: z.string().max(100).optional(),
})

const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '密码不能为空'),
})

const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  avatar: z.string().optional(),
  gender: z.string().max(10).optional(),
  phone: z.string().max(20).optional(),
})

router.post('/register', validate(registerSchema), authController.register)
router.post('/login', validate(loginSchema), authController.login)
router.post('/refresh', authController.refresh)
router.get('/me', auth, authController.me)
router.patch('/profile', auth, validate(updateProfileSchema), authController.updateProfile)

export default router
