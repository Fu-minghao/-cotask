import { create } from 'zustand'
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput, TaskStatus } from '@cotask/shared'
import { tasksApi } from './tasks.api'

interface TasksState {
  tasks: Task[]
  isLoading: boolean
  fetchTasks: (projectId: string) => Promise<void>
  createTask: (projectId: string, data: CreateTaskInput) => Promise<Task>
  updateTask: (projectId: string, taskId: string, data: UpdateTaskInput) => Promise<Task>
  deleteTask: (projectId: string, taskId: string) => Promise<void>
  moveTask: (projectId: string, taskId: string, data: ReorderTaskInput) => Promise<void>
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: false,

  fetchTasks: async (projectId) => {
    set({ isLoading: true })
    try {
      const res = await tasksApi.list(projectId)
      set({ tasks: res.data.data ?? [], isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  createTask: async (projectId, data) => {
    const res = await tasksApi.create(projectId, data)
    const task = res.data.data!
    set((s) => ({ tasks: [...s.tasks, task] }))
    return task
  },

  updateTask: async (projectId, taskId, data) => {
    const res = await tasksApi.update(projectId, taskId, data)
    const updated = res.data.data!
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? updated : t)) }))
    return updated
  },

  deleteTask: async (projectId, taskId) => {
    await tasksApi.delete(projectId, taskId)
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== taskId) }))
  },

  moveTask: async (projectId, taskId, data) => {
    // Optimistic update
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, status: data.status, sortOrder: data.sortOrder } : t,
      ),
    }))
    try {
      await tasksApi.reorder(projectId, taskId, data)
    } catch {
      // Revert on failure
      const { tasks } = get()
      await tasksApi.list(projectId).then((res) => set({ tasks: res.data.data ?? tasks }))
    }
  },
}))
