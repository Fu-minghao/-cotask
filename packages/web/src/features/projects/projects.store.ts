import { create } from 'zustand'
import type { Project, CreateProjectInput } from '@cotask/shared'
import { projectsApi } from './projects.api'

interface ProjectsState {
  projects: Project[]
  currentProject: Project | null
  isLoading: boolean
  fetchProjects: () => Promise<void>
  fetchProject: (id: string) => Promise<void>
  createProject: (data: CreateProjectInput) => Promise<Project>
  joinProject: (inviteCode: string) => Promise<Project>
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: [],
  currentProject: null,
  isLoading: false,

  fetchProjects: async () => {
    set({ isLoading: true })
    try {
      const res = await projectsApi.list()
      set({ projects: res.data.data ?? [], isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  fetchProject: async (id) => {
    const res = await projectsApi.getById(id)
    set({ currentProject: res.data.data })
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
    set((s) => ({ projects: [project, ...s.projects] }))
    return project
  },
}))
