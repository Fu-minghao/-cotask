import { Router } from 'express'
import { discussionController } from '../controllers/discussion.controller.js'
import { auth } from '../middleware/auth.middleware.js'
import { requireMember } from '../middleware/rbac.middleware.js'

const router = Router()

router.use(auth)
router.use('/:projectId/discussion', requireMember())

router.get('/:projectId/discussion/messages', discussionController.getMessages)

export default router
