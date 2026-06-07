import api from '@/lib/api'
import type { Project, ProjectMember, CreateProjectInput, JoinProjectInput, ProjectApplication, ApiResponse } from '@cotask/shared'

export const projectsApi = {
  list: () =>
    api.get<ApiResponse<Project[]>>('/projects'),

  explore: () =>
    api.get<ApiResponse<Project[]>>('/projects/explore'),

  getById: (id: string) =>
    api.get<ApiResponse<Project>>(`/projects/${id}`),

  create: (data: CreateProjectInput) =>
    api.post<ApiResponse<Project>>('/projects', data),

  join: (data: JoinProjectInput) =>
    api.post<ApiResponse<Project>>('/projects/join', data),

  joinById: (id: string) =>
    api.post<ApiResponse<Project>>(`/projects/${id}/join`),

  apply: (id: string) =>
    api.post<ApiResponse<ProjectApplication>>(`/projects/${id}/apply`),

  getApplications: (id: string) =>
    api.get<ApiResponse<ProjectApplication[]>>(`/projects/${id}/applications`),

  getMyApplication: (id: string) =>
    api.get<ApiResponse<ProjectApplication | null>>(`/projects/${id}/my-application`),

  approveApplication: (projectId: string, appId: string) =>
    api.patch<ApiResponse<null>>(`/projects/${projectId}/applications/${appId}/approve`),

  rejectApplication: (projectId: string, appId: string) =>
    api.patch<ApiResponse<null>>(`/projects/${projectId}/applications/${appId}/reject`),

  getMembers: (id: string) =>
    api.get<ApiResponse<ProjectMember[]>>(`/projects/${id}/members`),

  removeMember: (id: string, userId: string) =>
    api.delete<ApiResponse<null>>(`/projects/${id}/members/${userId}`),
}
