import { create } from 'zustand'
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput, TaskStatus } from '@cotask/shared'
import { tasksApi } from './tasks.api'
import { getSocket, registerTaskCallbacks, clearTaskCallbacks } from '@/lib/socket'

interface TasksState {
  tasks: Task[]
  isLoading: boolean
  projectId: string | null
  fetchTasks: (projectId: string) => Promise<void>
  createTask: (projectId: string, data: CreateTaskInput) => Promise<Task>
  updateTask: (projectId: string, taskId: string, data: UpdateTaskInput) => Promise<Task>
  deleteTask: (projectId: string, taskId: string) => Promise<void>
  moveTask: (projectId: string, taskId: string, data: ReorderTaskInput) => Promise<void>
  joinProjectRoom: (projectId: string) => void
  leaveProjectRoom: (projectId: string) => void
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: false,
  projectId: null,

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
    // Save pre-optimistic state for rollback
    const previousTasks = get().tasks
    // Optimistic update
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, status: data.status, sortOrder: data.sortOrder } : t,
      ),
    }))
    try {
      await tasksApi.reorder(projectId, taskId, data)
    } catch {
      // Revert on failure: try fetching fresh data, fall back to pre-optimistic state
      try {
        const res = await tasksApi.list(projectId)
        set({ tasks: res.data.data ?? previousTasks })
      } catch {
        set({ tasks: previousTasks })
      }
    }
  },

  joinProjectRoom: (projectId: string) => {
    const socket = getSocket()
    if (!socket) return
    socket.emit('join:project', projectId)
    set({ projectId })

    // Register socket callbacks for real-time updates
    registerTaskCallbacks({
      onTaskCreated: (data) => {
        if (data.projectId === projectId) {
          set((s) => {
            // Avoid duplicates
            if (s.tasks.some((t) => t.id === data.task.id)) return s
            return { tasks: [...s.tasks, data.task] }
          })
        }
      },
      onTaskUpdated: (data) => {
        if (data.projectId === projectId) {
          set((s) => ({
            tasks: s.tasks.map((t) => (t.id === data.task.id ? data.task : t)),
          }))
        }
      },
      onTaskDeleted: (data) => {
        if (data.projectId === projectId) {
          set((s) => ({
            tasks: s.tasks.filter((t) => t.id !== data.taskId),
          }))
        }
      },
      onTaskMoved: (data) => {
        if (data.projectId === projectId) {
          set((s) => ({
            tasks: s.tasks.map((t) => (t.id === data.task.id ? data.task : t)),
          }))
        }
      },
    })
  },

  leaveProjectRoom: (projectId: string) => {
    const socket = getSocket()
    if (socket) {
      socket.emit('leave:project', projectId)
    }
    clearTaskCallbacks()
    set({ projectId: null })
  },
}))
