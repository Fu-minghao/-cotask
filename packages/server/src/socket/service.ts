import type { Server, Socket } from 'socket.io'
import type { Task, DiscussionMessage } from '@cotask/shared'

let io: Server | null = null

export function setIo(server: Server) {
  io = server
}

export function getIo(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized')
  }
  return io
}

// Task event types
export interface TaskEvents {
  'task:created': { projectId: string; task: Task }
  'task:updated': { projectId: string; task: Task }
  'task:deleted': { projectId: string; taskId: string }
  'task:moved': { projectId: string; task: Task }
}

// Emit task events to project room
export function emitTaskCreated(projectId: string, task: Task) {
  if (!io) return
  io.to(`project:${projectId}`).emit('task:created', { projectId, task })
}

export function emitTaskUpdated(projectId: string, task: Task) {
  if (!io) return
  io.to(`project:${projectId}`).emit('task:updated', { projectId, task })
}

export function emitTaskDeleted(projectId: string, taskId: string) {
  if (!io) return
  io.to(`project:${projectId}`).emit('task:deleted', { projectId, taskId })
}

export function emitTaskMoved(projectId: string, task: Task) {
  if (!io) return
  io.to(`project:${projectId}`).emit('task:moved', { projectId, task })
}

// Discussion events
export function emitDiscussionNew(projectId: string, message: DiscussionMessage) {
  if (!io) return
  io.to(`project:${projectId}`).emit('discussion:new', { projectId, message })
}
