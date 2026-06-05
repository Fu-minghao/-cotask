import { prisma } from '../config/database.js'
import { AppError } from '../middleware/error.middleware.js'
import { generateInviteCode } from '../utils/invite.js'
import { Role } from '@cotask/shared'
import type { CreateProjectInput, Project, ProjectMember } from '@cotask/shared'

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
