import api from '@/lib/api'
import type { DiscussionMessage, ApiResponse } from '@cotask/shared'

export const discussionApi = {
  getMessages: (projectId: string, limit?: number, before?: string) => {
    const params = new URLSearchParams()
    if (limit) params.set('limit', String(limit))
    if (before) params.set('before', before)
    const qs = params.toString()
    return api.get<ApiResponse<DiscussionMessage[]>>(
      `/projects/${projectId}/discussion/messages${qs ? `?${qs}` : ''}`,
    )
  },
}
