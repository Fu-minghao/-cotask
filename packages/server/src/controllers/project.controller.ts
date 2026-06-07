import type { Request, Response, NextFunction } from 'express'
import { projectService } from '../services/project.service.js'
import { success } from '../utils/response.js'

export const projectController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.create(req.userId, req.body)
      res.status(201).json(success(project))
    } catch (err) {
      next(err)
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const projects = await projectService.list(req.userId)
      res.json(success(projects))
    } catch (err) {
      next(err)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.getById(req.params.id, req.userId)
      res.json(success(project))
    } catch (err) {
      next(err)
    }
  },

  async join(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.join(req.userId, req.body.inviteCode)
      res.json(success(project))
    } catch (err) {
      next(err)
    }
  },

  async explore(req: Request, res: Response, next: NextFunction) {
    try {
      const projects = await projectService.getPublicProjects(req.userId)
      res.json(success(projects))
    } catch (err) {
      next(err)
    }
  },

  async joinById(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.joinById(req.userId, req.params.id)
      res.json(success(project))
    } catch (err) {
      next(err)
    }
  },

  async apply(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await projectService.applyToProject(req.userId, req.params.id)
      res.status(201).json(success(application))
    } catch (err) {
      next(err)
    }
  },

  async getApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const applications = await projectService.getProjectApplications(req.params.id, req.userId)
      res.json(success(applications))
    } catch (err) {
      next(err)
    }
  },

  async approveApplication(req: Request, res: Response, next: NextFunction) {
    try {
      await projectService.approveApplication(req.params.appId, req.userId)
      res.json(success(null, '已同意'))
    } catch (err) {
      next(err)
    }
  },

  async rejectApplication(req: Request, res: Response, next: NextFunction) {
    try {
      await projectService.rejectApplication(req.params.appId, req.userId)
      res.json(success(null, '已拒绝'))
    } catch (err) {
      next(err)
    }
  },

  async getMyApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const application = await projectService.getMyApplication(req.userId, req.params.id)
      res.json(success(application))
    } catch (err) {
      next(err)
    }
  },

  async getMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const members = await projectService.getMembers(req.params.id)
      res.json(success(members))
    } catch (err) {
      next(err)
    }
  },

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      await projectService.removeMember(req.params.id, req.params.userId, req.userId)
      res.json(success(null, '已移除'))
    } catch (err) {
      next(err)
    }
  },
}
