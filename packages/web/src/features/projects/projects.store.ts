import { create } from 'zustand'
import type { Project, CreateProjectInput, ProjectApplication } from '@cotask/shared'
import { projectsApi } from './projects.api'

interface ProjectsState {
  projects: Project[]
  exploreProjects: Project[]
  currentProject: Project | null
  applications: ProjectApplication[]
  isLoading: boolean
  exploreLoading: boolean
  applicationsLoading: boolean
  error: string | null
  fetchProjects: () => Promise<void>
  fetchExploreProjects: () => Promise<void>
  fetchProject: (id: string) => Promise<void>
  fetchApplications: (projectId: string) => Promise<void>
  createProject: (data: CreateProjectInput) => Promise<Project>
  joinProject: (inviteCode: string) => Promise<Project>
  applyToProject: (projectId: string) => Promise<ProjectApplication>
  approveApplication: (projectId: string, appId: string) => Promise<void>
  rejectApplication: (projectId: string, appId: string) => Promise<void>
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: [],
  exploreProjects: [],
  currentProject: null,
  applications: [],
  isLoading: false,
  exploreLoading: false,
  applicationsLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await projectsApi.list()
      set({ projects: res.data.data ?? [], isLoading: false })
    } catch {
      set({ isLoading: false, error: '加载项目列表失败' })
    }
  },

  fetchExploreProjects: async () => {
    set({ exploreLoading: true, error: null })
    try {
      const res = await projectsApi.explore()
      set({ exploreProjects: res.data.data ?? [], exploreLoading: false })
    } catch {
      set({ exploreLoading: false, error: '加载项目广场失败' })
    }
  },

  fetchProject: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const res = await projectsApi.getById(id)
      set({ currentProject: res.data.data, isLoading: false })
    } catch {
      set({ isLoading: false, error: '加载项目详情失败' })
    }
  },

  fetchApplications: async (projectId) => {
    set({ applicationsLoading: true, error: null })
    try {
      const res = await projectsApi.getApplications(projectId)
      set({ applications: res.data.data ?? [], applicationsLoading: false })
    } catch {
      set({ applicationsLoading: false, error: '加载申请列表失败' })
    }
  },

  createProject: async (data) => {
    const res = await projectsApi.create(data)
    const project = res.data.data!
    set((s) => ({ projects: [project, ...s.projects] }))
    return project
  },

  joinProject: async (inviteCode) => {
    const res = await projectsApi.join({ inviteCode })
    const project = res.data.data!
    set((s) => ({
      projects: [project, ...s.projects],
      exploreProjects: s.exploreProjects.filter((p) => p.id !== project.id),
    }))
    return project
  },

  applyToProject: async (projectId) => {
    const res = await projectsApi.apply(projectId)
    return res.data.data!
  },

  approveApplication: async (projectId, appId) => {
    await projectsApi.approveApplication(projectId, appId)
    set((s) => ({
      applications: s.applications.filter((a) => a.id !== appId),
    }))
  },

  rejectApplication: async (projectId, appId) => {
    await projectsApi.rejectApplication(projectId, appId)
    set((s) => ({
      applications: s.applications.filter((a) => a.id !== appId),
    }))
  },
}))
