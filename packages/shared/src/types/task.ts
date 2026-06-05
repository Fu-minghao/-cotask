import type { TaskStatus } from '../constants/task-status'
import type { Priority } from '../constants/priority'

export interface Task {
  id: string
  projectId: string
  title: string
  description: string | null
  assigneeId: string | null
  status: TaskStatus
  priority: Priority
  difficulty: number
  dependsOn: string | null
  sortOrder: number
  dueDate: string | null
  createdAt: string
  updatedAt: string
  assignee?: {
    id: string
    name: string
    avatar: string | null
  } | null
  dependsOnTask?: {
    id: string
    title: string
  } | null
}

export interface CreateTaskInput {
  title: string
  description?: string
  assigneeId?: string
  status?: TaskStatus
  priority?: Priority
  difficulty?: number
  dependsOn?: string
  dueDate?: string
}

export interface UpdateTaskInput {
  title?: string
  description?: string | null
  assigneeId?: string | null
  status?: TaskStatus
  priority?: Priority
  difficulty?: number
  dependsOn?: string | null
  dueDate?: string | null
}

export interface ReorderTaskInput {
  status: TaskStatus
  sortOrder: number
}
