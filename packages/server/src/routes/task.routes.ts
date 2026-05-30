import { Router } from 'express'
import { z } from 'zod'
import { taskController } from '../controllers/task.controller.js'
import { auth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { requireMember } from '../middleware/rbac.middleware.js'

const router = Router()

const createTaskSchema = z.object({
  title: z.string().min(1, '任务标题不能为空').max(200),
  description: z.string().max(2000).optional(),
  assigneeId: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
  priority: z.enum(['P0', 'P1', 'P2']).optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
  dependsOn: z.string().optional(),
  dueDate: z.string().datetime().optional(),
})

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
  priority: z.enum(['P0', 'P1', 'P2']).optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
  dependsOn: z.string().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
})

const reorderSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
  sortOrder: z.number().int().min(0),
})

router.use(auth)
router.use('/:projectId/*', requireMember())

router.get('/:projectId/tasks', taskController.list)
router.post('/:projectId/tasks', validate(createTaskSchema), taskController.create)
router.patch('/:projectId/tasks/:taskId', validate(updateTaskSchema), taskController.update)
router.delete('/:projectId/tasks/:taskId', taskController.delete)
router.patch('/:projectId/tasks/:taskId/reorder', validate(reorderSchema), taskController.reorder)

export default router
