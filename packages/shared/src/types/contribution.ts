export interface Contribution {
  id: string
  projectId: string
  userId: string
  type: string
  targetId: string | null
  value: number
  metadata: Record<string, unknown> | null
  createdAt: string
}

export interface ContributionSummary {
  userId: string
  userName: string
  userAvatar: string | null
  taskCompleted: number
  totalScore: number
}
