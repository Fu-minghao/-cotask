export interface DiscussionMessage {
  id: string
  projectId: string
  userId: string
  content: string
  createdAt: string
  user: {
    id: string
    name: string
    avatar: string | null
  }
}
