import { prisma } from '../config/database.js'
import { AppError } from '../middleware/error.middleware.js'
import type { ContributionSummary } from '@cotask/shared'

export const contributionService = {
  async getSummary(projectId: string, userId: string): Promise<ContributionSummary[]> {
    // Check member
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    })
    if (!member) throw new AppError(403, '不是项目成员')

    // Get all members
    const members = await prisma.projectMember.findMany({
      where: { projectId },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    })

    // Get task completion counts per user
    const taskCounts = await prisma.contribution.groupBy({
      by: ['userId'],
      where: { projectId, type: 'task_complete' },
      _sum: { value: true },
      _count: { id: true },
    })

    const taskCountMap = new Map(
      taskCounts.map((tc) => [tc.userId, { count: tc._count.id, score: tc._sum.value ?? 0 }]),
    )

    return members.map((m) => {
      const stats = taskCountMap.get(m.userId)
      return {
        userId: m.userId,
        userName: m.user.name,
        userAvatar: m.user.avatar,
        taskCompleted: stats?.count ?? 0,
        totalScore: stats?.score ?? 0,
      }
    })
  },
}
