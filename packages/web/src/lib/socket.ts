import { io, type Socket } from 'socket.io-client'
import type { Task } from '@cotask/shared'

let socket: Socket | null = null

// Event callback types
type TaskCreatedCallback = (data: { projectId: string; task: Task }) => void
type TaskUpdatedCallback = (data: { projectId: string; task: Task }) => void
type TaskDeletedCallback = (data: { projectId: string; taskId: string }) => void
type TaskMovedCallback = (data: { projectId: string; task: Task }) => void

// Store callbacks
let onTaskCreated: TaskCreatedCallback | null = null
let onTaskUpdated: TaskUpdatedCallback | null = null
let onTaskDeleted: TaskDeletedCallback | null = null
let onTaskMoved: TaskMovedCallback | null = null

export function getSocket(): Socket | null {
  if (!socket) {
    const accessToken = localStorage.getItem('accessToken')
    if (!accessToken) {
      return null
    }
    // Use dynamic auth function so reconnect picks up refreshed tokens
    socket = io({
      auth: (cb) => {
        cb({ token: localStorage.getItem('accessToken') })
      },
    })

    // Setup event listeners
    socket.on('task:created', (data) => {
      if (onTaskCreated) onTaskCreated(data)
    })

    socket.on('task:updated', (data) => {
      if (onTaskUpdated) onTaskUpdated(data)
    })

    socket.on('task:deleted', (data) => {
      if (onTaskDeleted) onTaskDeleted(data)
    })

    socket.on('task:moved', (data) => {
      if (onTaskMoved) onTaskMoved(data)
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.off('task:created')
    socket.off('task:updated')
    socket.off('task:deleted')
    socket.off('task:moved')
    socket.disconnect()
    socket = null
  }
  clearTaskCallbacks()
}

// Register callbacks for task events
export function registerTaskCallbacks(callbacks: {
  onTaskCreated?: TaskCreatedCallback
  onTaskUpdated?: TaskUpdatedCallback
  onTaskDeleted?: TaskDeletedCallback
  onTaskMoved?: TaskMovedCallback
}) {
  if (callbacks.onTaskCreated) onTaskCreated = callbacks.onTaskCreated
  if (callbacks.onTaskUpdated) onTaskUpdated = callbacks.onTaskUpdated
  if (callbacks.onTaskDeleted) onTaskDeleted = callbacks.onTaskDeleted
  if (callbacks.onTaskMoved) onTaskMoved = callbacks.onTaskMoved
}

// Clear callbacks (e.g., when leaving project)
export function clearTaskCallbacks() {
  onTaskCreated = null
  onTaskUpdated = null
  onTaskDeleted = null
  onTaskMoved = null
}
