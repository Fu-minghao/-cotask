import api from '@/lib/api'
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput, ApiResponse } from '@cotask/shared'

export const tasksApi = {
  list: (projectId: string) =>
    api.get<ApiResponse<Task[]>>(`/projects/${projectId}/tasks`),

  create: (projectId: string, data: CreateTaskInput) =>
    api.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, data),

  update: (projectId: string, taskId: string, data: UpdateTaskInput) =>
    api.patch<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`, data),

  delete: (projectId: string, taskId: string) =>
    api.delete<ApiResponse<null>>(`/projects/${projectId}/tasks/${taskId}`),

  reorder: (projectId: string, taskId: string, data: ReorderTaskInput) =>
    api.patch<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}/reorder`, data),
}
