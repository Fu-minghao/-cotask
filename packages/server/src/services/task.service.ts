import { prisma } from '../config/database.js'
import { AppError } from '../middleware/error.middleware.js'
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput } from '@cotask/shared'
import { emitTaskCreated, emitTaskUpdated, emitTaskDeleted, emitTaskMoved } from '../socket/service.js'

export const taskService = {
  async list(projectId: string): Promise<Task[]> {
    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        dependsOnTask: { select: { id: true, title: true } },
      },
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

    // Validate dependsOn belongs to the same project
    if (data.dependsOn) {
      const depTask = await prisma.task.findFirst({
        where: { id: data.dependsOn, projectId },
      })
      if (!depTask) throw new AppError(400, '依赖的任务不存在于当前项目')
    }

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
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        dependsOnTask: { select: { id: true, title: true } },
      },
    })

    const formattedTask = formatTask(task)
    emitTaskCreated(projectId, formattedTask)
    return formattedTask
  },

  async update(projectId: string, taskId: string, data: UpdateTaskInput): Promise<Task> {
    const existing = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!existing) throw new AppError(404, '任务不存在')

    // Validate dependsOn
    if (data.dependsOn !== undefined && data.dependsOn !== null) {
      if (data.dependsOn === taskId) throw new AppError(400, '任务不能依赖自身')
      const depTask = await prisma.task.findFirst({
        where: { id: data.dependsOn, projectId },
      })
      if (!depTask) throw new AppError(400, '依赖的任务不存在于当前项目')
    }

    if (data.status !== undefined) {
      await this.handleTaskCompletion(taskId, projectId, data.status, existing.status, existing.assigneeId, existing.difficulty)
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
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        dependsOnTask: { select: { id: true, title: true } },
      },
    })

    const formattedTask = formatTask(task)
    emitTaskUpdated(projectId, formattedTask)
    return formattedTask
  },

  async delete(projectId: string, taskId: string): Promise<void> {
    const task = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!task) throw new AppError(404, '任务不存在')

    // Check if any other task depends on this one
    const dependents = await prisma.task.findMany({
      where: { dependsOn: taskId },
      select: { id: true, title: true },
    })
    if (dependents.length > 0) {
      const titles = dependents.map((t) => `「${t.title}」`).join('、')
      throw new AppError(409, `无法删除：以下任务依赖此任务：${titles}，请先移除依赖关系`)
    }

    await prisma.task.delete({ where: { id: taskId } })
    emitTaskDeleted(projectId, taskId)
  },

  async reorder(projectId: string, taskId: string, data: ReorderTaskInput): Promise<Task> {
    const existing = await prisma.task.findFirst({ where: { id: taskId, projectId } })
    if (!existing) throw new AppError(404, '任务不存在')

    await this.handleTaskCompletion(taskId, projectId, data.status, existing.status, existing.assigneeId, existing.difficulty)

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        status: data.status,
        sortOrder: data.sortOrder,
      },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        dependsOnTask: { select: { id: true, title: true } },
      },
    })

    const formattedTask = formatTask(task)
    emitTaskMoved(projectId, formattedTask)
    return formattedTask
  },

  async handleTaskCompletion(
    taskId: string,
    projectId: string,
    newStatus: string | undefined,
    oldStatus: string,
    assigneeId: string | null,
    difficulty: number,
  ) {
    // Task moved from DONE to a non-DONE status: remove contribution
    if (oldStatus === 'DONE' && newStatus && newStatus !== 'DONE' && assigneeId) {
      await prisma.contribution.deleteMany({
        where: { projectId, userId: assigneeId, type: 'task_complete', targetId: taskId },
      })
      return
    }

    // Task moved to DONE: create contribution (ignore duplicate via unique constraint)
    if (newStatus === 'DONE' && assigneeId) {
      try {
        await prisma.contribution.create({
          data: {
            projectId,
            userId: assigneeId,
            type: 'task_complete',
            targetId: taskId,
            value: difficulty,
          },
        })
      } catch (err: unknown) {
        // P2002 = unique constraint violation → record already exists, safe to ignore
        if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'P2002') return
        throw err
      }
    }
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
  dependsOnTask: { id: string; title: string } | null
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
    dependsOnTask: task.dependsOnTask,
  }
}
