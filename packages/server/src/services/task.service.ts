import { prisma } from '../config/database.js'
import { AppError } from '../middleware/error.middleware.js'
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput } from '@cotask/shared'

export const taskService = {
  async list(projectId: string): Promise<Task[]> {
    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: { assignee: { select: { id: true, name: true, avatar: true } } },
      orderBy: [{ status: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    return tasks.map(formatTask)
  },

  async create(projectId: string, userId: string, data: CreateTaskInput): Promise<Task> {
    // Check member
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (!member) throw new AppError(403, '不是项目成员')

    // Get max sortOrder for the target status
    const maxOrder = await prisma.task.findFirst({
      where: { projectId, status: data.status ?? 'TODO' },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    })

    const task = await prisma.task.create({
      data: {
        projectId,
        title: data.title,
        description: data.description ?? null,
        assigneeId: data.assigneeId ?? null,
        status: data.status ?? 'TODO',
        priority: data.priority ?? 'P1',
        difficulty: data.difficulty ?? 1,
        dependsOn: data.dependsOn ?? null,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        sortOrder: (maxOrder?.sortOrder ?? -1) + 1,
      },
      include: { assignee: { select: { id: true, name: true, avatar: true } } },
    })

    return formatTask(task)
  },

  async update(projectId: string, taskId: string, data: UpdateTaskInput): Promise<Task> {
    const existing = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!existing) throw new AppError(404, '任务不存在')

    // If status changed to DONE, create contribution record
    if (data.status === 'DONE' && existing.status !== 'DONE' && existing.assigneeId) {
      await prisma.contribution.create({
        data: {
          projectId,
          userId: existing.assigneeId,
          type: 'task_complete',
          targetId: taskId,
          value: existing.difficulty,
        },
      })
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.assigneeId !== undefined && { assigneeId: data.assigneeId }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
        ...(data.dependsOn !== undefined && { dependsOn: data.dependsOn }),
        ...(data.dueDate !== undefined && { dueDate: data.dueDate ? new Date(data.dueDate) : null }),
      },
      include: { assignee: { select: { id: true, name: true, avatar: true } } },
    })

    return formatTask(task)
  },

  async delete(projectId: string, taskId: string): Promise<void> {
    const task = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!task) throw new AppError(404, '任务不存在')

    await prisma.task.delete({ where: { id: taskId } })
  },

  async reorder(projectId: string, taskId: string, data: ReorderTaskInput): Promise<Task> {
    const existing = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!existing) throw new AppError(404, '任务不存在')

    // If status changed to DONE, create contribution record
    if (data.status === 'DONE' && existing.status !== 'DONE' && existing.assigneeId) {
      await prisma.contribution.create({
        data: {
          projectId,
          userId: existing.assigneeId,
          type: 'task_complete',
          targetId: taskId,
          value: existing.difficulty,
        },
      })
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        status: data.status,
        sortOrder: data.sortOrder,
      },
      include: { assignee: { select: { id: true, name: true, avatar: true } } },
    })

    return formatTask(task)
  },
}

function formatTask(task: {
  id: string
  projectId: string
  title: string
  description: string | null
  assigneeId: string | null
  status: string
  priority: string
  difficulty: number
  dependsOn: string | null
  sortOrder: number
  dueDate: Date | null
  createdAt: Date
  updatedAt: Date
  assignee: { id: string; name: string; avatar: string | null } | null
}): Task {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    assigneeId: task.assigneeId,
    status: task.status as Task['status'],
    priority: task.priority as Task['priority'],
    difficulty: task.difficulty,
    dependsOn: task.dependsOn,
    sortOrder: task.sortOrder,
    dueDate: task.dueDate?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    assignee: task.assignee,
  }
}
