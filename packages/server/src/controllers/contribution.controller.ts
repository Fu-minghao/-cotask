import type { Request, Response, NextFunction } from 'express'
import { contributionService } from '../services/contribution.service.js'
import { success } from '../utils/response.js'

export const contributionController = {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await contributionService.getSummary(req.params.projectId, req.userId)
      res.json(success(summary))
    } catch (err) {
      next(err)
    }
  },
}
