import type { Server, Socket } from 'socket.io'
import { prisma } from '../../config/database.js'

export function setupPresence(io: Server) {
  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId as string
    if (!userId) {
      socket.disconnect()
      return
    }

    console.log(`[Socket] User connected: ${userId}`)
    socket.join(`user:${userId}`)

    socket.on('join:project', async (projectId: string) => {
      // Verify user is a member of the project before joining
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId } },
      })
      if (!member) return

      socket.join(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('user:online', { userId })
    })

    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('user:offline', { userId })
    })

    socket.on('disconnect', () => {
      // Broadcast offline to all project rooms this socket was in
      const rooms = [...socket.rooms].filter((r) => r.startsWith('project:'))
      for (const room of rooms) {
        socket.to(room).emit('user:offline', { userId })
      }
      console.log(`[Socket] User disconnected: ${userId}`)
    })
  })
}
