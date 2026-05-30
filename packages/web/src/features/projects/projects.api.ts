import api from '@/lib/api'
import type { Project, ProjectMember, CreateProjectInput, JoinProjectInput, ApiResponse } from '@cotask/shared'

export const projectsApi = {
  list: () =>
    api.get<ApiResponse<Project[]>>('/projects'),

  getById: (id: string) =>
    api.get<ApiResponse<Project>>(`/projects/${id}`),

  create: (data: CreateProjectInput) =>
    api.post<ApiResponse<Project>>('/projects', data),

  join: (data: JoinProjectInput) =>
    api.post<ApiResponse<Project>>('/projects/join', data),

  getMembers: (id: string) =>
    api.get<ApiResponse<ProjectMember[]>>(`/projects/${id}/members`),

  removeMember: (id: string, userId: string) =>
    api.delete<ApiResponse<null>>(`/projects/${id}/members/${userId}`),
}
