import { prisma } from '../config/database.js'
import { AppError } from '../middleware/error.middleware.js'
import { generateInviteCode } from '../utils/invite.js'
import { Role } from '@cotask/shared'
import type { CreateProjectInput, Project, ProjectMember, ProjectApplication } from '@cotask/shared'

export const projectService = {
  async create(userId: string, data: CreateProjectInput): Promise<Project> {
    const project = await prisma.project.create({
      data: {
        name: data.name,
        course: data.course ?? null,
        description: data.description ?? null,
        deadline: data.deadline ? new Date(data.deadline) : null,
        inviteCode: generateInviteCode(),
        createdBy: userId,
        members: {
          create: {
            userId,
            role: Role.OWNER,
          },
        },
      },
      include: {
        _count: { select: { members: true, tasks: true } },
        tasks: { where: { status: 'DONE' }, select: { id: true } },
      },
    })

    return formatProject(project)
  },

  async list(userId: string): Promise<Project[]> {
    const memberships = await prisma.projectMember.findMany({
      where: { userId },
      include: {
        project: {
          include: {
            _count: { select: { members: true, tasks: true } },
            tasks: { where: { status: 'DONE' }, select: { id: true } },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    })

    return memberships.map((m) => formatProject(m.project))
  },

  async getById(projectId: string, userId: string): Promise<Project> {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (!member) throw new AppError(403, '不是项目成员')

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        _count: { select: { members: true, tasks: true } },
        tasks: { where: { status: 'DONE' }, select: { id: true } },
      },
    })
    if (!project) throw new AppError(404, '项目不存在')

    return formatProject(project)
  },

  async join(userId: string, inviteCode: string): Promise<Project> {
    const project = await prisma.project.findUnique({
      where: { inviteCode },
    })
    if (!project) throw new AppError(404, '邀请码无效')

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: project.id, userId } },
    })
    if (existing) throw new AppError(409, '已加入该项目')

    await prisma.projectMember.create({
      data: {
        projectId: project.id,
        userId,
        role: Role.MEMBER,
      },
    })

    const full = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        _count: { select: { members: true, tasks: true } },
        tasks: { where: { status: 'DONE' }, select: { id: true } },
      },
    })
    if (!full) throw new AppError(404, '项目不存在')
    return formatProject(full)
  },

  async getMembers(projectId: string): Promise<ProjectMember[]> {
    const members = await prisma.projectMember.findMany({
      where: { projectId },
      include: { user: { select: { id: true, name: true, avatar: true } } },
      orderBy: { joinedAt: 'asc' },
    })

    return members.map((m) => ({
      projectId: m.projectId,
      userId: m.userId,
      role: m.role as Role,
      joinedAt: m.joinedAt.toISOString(),
      user: m.user,
    }))
  },

  async getPublicProjects(userId: string): Promise<Project[]> {
    const projects = await prisma.project.findMany({
      where: {
        members: {
          none: { userId },
        },
      },
      include: {
        _count: { select: { members: true, tasks: true } },
        tasks: { where: { status: 'DONE' }, select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return projects.map(formatProject)
  },

  async joinById(userId: string, projectId: string): Promise<Project> {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    })
    if (!project) throw new AppError(404, '项目不存在')

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (existing) throw new AppError(409, '已加入该项目')

    await prisma.projectMember.create({
      data: {
        projectId,
        userId,
        role: Role.MEMBER,
      },
    })

    const full = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        _count: { select: { members: true, tasks: true } },
        tasks: { where: { status: 'DONE' }, select: { id: true } },
      },
    })
    if (!full) throw new AppError(404, '项目不存在')
    return formatProject(full)
  },

  async applyToProject(userId: string, projectId: string): Promise<ProjectApplication> {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    })
    if (!project) throw new AppError(404, '项目不存在')

    const existingMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (existingMember) throw new AppError(409, '已加入该项目')

    const existingApp = await prisma.projectApplication.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (existingApp) {
      if (existingApp.status === 'PENDING') throw new AppError(409, '已提交申请，请等待审批')
      if (existingApp.status === 'APPROVED') throw new AppError(409, '申请已通过')
      // 如果之前被拒绝，允许重新申请
      const updated = await prisma.projectApplication.update({
        where: { id: existingApp.id },
        data: { status: 'PENDING' },
      })
      return {
        id: updated.id,
        projectId: updated.projectId,
        userId: updated.userId,
        status: updated.status,
        createdAt: updated.createdAt.toISOString(),
      }
    }

    const application = await prisma.projectApplication.create({
      data: { projectId, userId },
    })

    return {
      id: application.id,
      projectId: application.projectId,
      userId: application.userId,
      status: application.status,
      createdAt: application.createdAt.toISOString(),
    }
  },

  async getProjectApplications(projectId: string, userId: string): Promise<ProjectApplication[]> {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (!member) throw new AppError(403, '不是项目成员')
    if (member.role !== Role.OWNER && member.role !== Role.ADMIN) {
      throw new AppError(403, '没有权限查看申请')
    }

    const applications = await prisma.projectApplication.findMany({
      where: { projectId, status: 'PENDING' },
      include: { user: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return applications.map((a) => ({
      id: a.id,
      projectId: a.projectId,
      userId: a.userId,
      status: a.status,
      createdAt: a.createdAt.toISOString(),
      user: a.user,
    }))
  },

  async approveApplication(applicationId: string, operatorId: string): Promise<void> {
    const application = await prisma.projectApplication.findUnique({
      where: { id: applicationId },
    })
    if (!application) throw new AppError(404, '申请不存在')
    if (application.status !== 'PENDING') throw new AppError(409, '该申请已处理')

    const operator = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: application.projectId, userId: operatorId } },
    })
    if (!operator) throw new AppError(403, '不是项目成员')
    if (operator.role !== Role.OWNER && operator.role !== Role.ADMIN) {
      throw new AppError(403, '没有权限审批')
    }

    // 检查是否已经是成员
    const existingMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: application.projectId, userId: application.userId } },
    })
    if (existingMember) {
      await prisma.projectApplication.update({
        where: { id: applicationId },
        data: { status: 'APPROVED' },
      })
      return
    }

    // 同意申请：创建成员记录 + 更新申请状态
    await prisma.$transaction([
      prisma.projectMember.create({
        data: {
          projectId: application.projectId,
          userId: application.userId,
          role: Role.MEMBER,
        },
      }),
      prisma.projectApplication.update({
        where: { id: applicationId },
        data: { status: 'APPROVED' },
      }),
    ])
  },

  async rejectApplication(applicationId: string, operatorId: string): Promise<void> {
    const application = await prisma.projectApplication.findUnique({
      where: { id: applicationId },
    })
    if (!application) throw new AppError(404, '申请不存在')
    if (application.status !== 'PENDING') throw new AppError(409, '该申请已处理')

    const operator = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: application.projectId, userId: operatorId } },
    })
    if (!operator) throw new AppError(403, '不是项目成员')
    if (operator.role !== Role.OWNER && operator.role !== Role.ADMIN) {
      throw new AppError(403, '没有权限审批')
    }

    await prisma.projectApplication.update({
      where: { id: applicationId },
      data: { status: 'REJECTED' },
    })
  },

  async getMyApplication(userId: string, projectId: string): Promise<ProjectApplication | null> {
    const app = await prisma.projectApplication.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (!app) return null
    return {
      id: app.id,
      projectId: app.projectId,
      userId: app.userId,
      status: app.status,
      createdAt: app.createdAt.toISOString(),
    }
  },

  async removeMember(projectId: string, targetUserId: string, operatorId: string): Promise<void> {
    if (targetUserId === operatorId) {
      throw new AppError(400, '不能移除自己')
    }

    const target = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: targetUserId } },
    })
    if (!target) throw new AppError(404, '该用户不是项目成员')
    if (target.role === Role.OWNER) throw new AppError(403, '不能移除项目创建者')

    await prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId: targetUserId } },
    })
  },
}

function formatProject(project: {
  id: string
  name: string
  course: string | null
  description: string | null
  deadline: Date | null
  inviteCode: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
  _count: { members: number; tasks: number }
  tasks: { id: string }[]
}): Project {
  return {
    id: project.id,
    name: project.name,
    course: project.course,
    description: project.description,
    deadline: project.deadline?.toISOString() ?? null,
    inviteCode: project.inviteCode,
    createdBy: project.createdBy,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    memberCount: project._count.members,
    taskCount: project._count.tasks,
    completedTaskCount: project.tasks.length,
  }
}
