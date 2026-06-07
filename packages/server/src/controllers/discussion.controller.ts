import type { Request, Response, NextFunction } from 'express'
import { discussionService } from '../services/discussion.service.js'
import { success } from '../utils/response.js'

export const discussionController = {
  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params
      const limit = req.query.limit ? Number(req.query.limit) : 50
      const before = req.query.before as string | undefined
      const messages = await discussionService.getMessages(projectId, limit, before)
      res.json(success(messages))
    } catch (err) {
      next(err)
    }
  },
}
