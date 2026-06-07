import { Router } from 'express'
import { z } from 'zod'
import { projectController } from '../controllers/project.controller.js'
import { auth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { requireRole, requireMember } from '../middleware/rbac.middleware.js'
import { Role } from '@cotask/shared'

const router = Router()

const createProjectSchema = z.object({
  name: z.string().min(1, '项目名称不能为空').max(100),
  course: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  deadline: z.string().datetime().optional(),
})

const joinSchema = z.object({
  inviteCode: z.string().min(1, '邀请码不能为空'),
})

router.use(auth)

router.get('/explore', projectController.explore)
router.post('/', validate(createProjectSchema), projectController.create)
router.get('/', projectController.list)
router.post('/join', validate(joinSchema), projectController.join)
router.post('/:id/join', projectController.joinById)
router.post('/:id/apply', projectController.apply)
router.get('/:id/applications', requireMember(), projectController.getApplications)
router.get('/:id/my-application', projectController.getMyApplication)
router.patch('/:id/applications/:appId/approve', requireMember(), projectController.approveApplication)
router.patch('/:id/applications/:appId/reject', requireMember(), projectController.rejectApplication)
router.get('/:id', requireMember(), projectController.getById)
router.get('/:id/members', requireMember(), projectController.getMembers)
router.delete(
  '/:id/members/:userId',
  requireRole(Role.OWNER, Role.ADMIN),
  projectController.removeMember,
)

export default router
