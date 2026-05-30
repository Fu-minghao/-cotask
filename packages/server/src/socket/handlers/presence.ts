import type { Server, Socket } from 'socket.io'

export function setupPresence(io: Server) {
  io.on('connection', (socket: Socket) => {
    const userId = socket.handshake.auth.userId as string
    if (!userId) {
      socket.disconnect()
      return
    }

    console.log(`[Socket] User connected: ${userId}`)
    socket.join(`user:${userId}`)

    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('user:online', { userId })
    })

    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('user:offline', { userId })
    })

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${userId}`)
    })
  })
}
