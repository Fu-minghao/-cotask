import type { Role } from '../constants/roles'

export interface Project {
  id: string
  name: string
  course: string | null
  description: string | null
  deadline: string | null
  inviteCode: string
  createdBy: string
  createdAt: string
  updatedAt: string
  memberCount?: number
  taskCount?: number
  completedTaskCount?: number
}

export interface ProjectMember {
  projectId: string
  userId: string
  role: Role
  joinedAt: string
  user?: {
    id: string
    name: string
    avatar: string | null
  }
}

export interface CreateProjectInput {
  name: string
  course?: string
  description?: string
  deadline?: string
}

export interface JoinProjectInput {
  inviteCode: string
}

export interface ProjectApplication {
  id: string
  projectId: string
  userId: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  user?: {
    id: string
    name: string
    avatar: string | null
  }
}
