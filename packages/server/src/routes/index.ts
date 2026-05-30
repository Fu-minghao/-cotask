import { Router } from 'express'
import authRoutes from './auth.routes.js'
import projectRoutes from './project.routes.js'
import taskRoutes from './task.routes.js'
import contributionRoutes from './contribution.routes.js'

const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)
router.use('/projects', taskRoutes)
router.use('/projects', contributionRoutes)

export default router
