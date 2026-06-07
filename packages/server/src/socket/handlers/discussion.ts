import type { Server, Socket } from 'socket.io'
import { prisma } from '../../config/database.js'
import { emitDiscussionNew } from '../service.js'

export function setupDiscussion(io: Server) {
  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId as string
    if (!userId) return

    socket.on('discussion:send', async (data: { projectId: string; content: string }) => {
      const { projectId, content } = data
      if (!content?.trim()) return

      // Verify membership
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId } },
      })
      if (!member) return

      // Save to DB
      const message = await prisma.discussionMessage.create({
        data: { projectId, userId, content: content.trim() },
        include: { user: { select: { id: true, name: true, avatar: true } } },
      })

      // Broadcast to project room
      emitDiscussionNew(projectId, {
        id: message.id,
        projectId: message.projectId,
        userId: message.userId,
        content: message.content,
        createdAt: message.createdAt.toISOString(),
        user: message.user,
      })
    })
  })
}
