import { Router } from 'express'
import { contributionController } from '../controllers/contribution.controller.js'
import { auth } from '../middleware/auth.middleware.js'
import { requireMember } from '../middleware/rbac.middleware.js'

const router = Router()

router.use(auth)
router.use('/:projectId/*', requireMember())
router.get('/:projectId/contributions', contributionController.getSummary)

export default router
