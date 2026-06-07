import { prisma } from '../config/database.js'
import type { DiscussionMessage } from '@cotask/shared'

export const discussionService = {
  async getMessages(projectId: string, limit = 50, before?: string): Promise<DiscussionMessage[]> {
    const messages = await prisma.discussionMessage.findMany({
      where: {
        projectId,
        ...(before ? { createdAt: { lt: new Date(before) } } : {}),
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return messages.reverse().map(formatMessage)
  },

  async createMessage(projectId: string, userId: string, content: string): Promise<DiscussionMessage> {
    const message = await prisma.discussionMessage.create({
      data: { projectId, userId, content },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    })
    return formatMessage(message)
  },
}

function formatMessage(msg: {
  id: string
  projectId: string
  userId: string
  content: string
  createdAt: Date
  user: { id: string; name: string; avatar: string | null }
}): DiscussionMessage {
  return {
    id: msg.id,
    projectId: msg.projectId,
    userId: msg.userId,
    content: msg.content,
    createdAt: msg.createdAt.toISOString(),
    user: msg.user,
  }
}
