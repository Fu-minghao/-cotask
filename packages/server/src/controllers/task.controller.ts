import type { Request, Response, NextFunction } from 'express'
import { taskService } from '../services/task.service.js'
import { success } from '../utils/response.js'

export const taskController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const tasks = await taskService.list(req.params.projectId)
      res.json(success(tasks))
    } catch (err) {
      next(err)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.create(req.params.projectId, req.userId, req.body)
      res.status(201).json(success(task))
    } catch (err) {
      next(err)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.update(req.params.projectId, req.params.taskId, req.body)
      res.json(success(task))
    } catch (err) {
      next(err)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await taskService.delete(req.params.projectId, req.params.taskId)
      res.json(success(null, '已删除'))
    } catch (err) {
      next(err)
    }
  },

  async reorder(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.reorder(req.params.projectId, req.params.taskId, req.body)
      res.json(success(task))
    } catch (err) {
      next(err)
    }
  },
}
