import api from '@/lib/api'
import type { ContributionSummary, ApiResponse } from '@cotask/shared'

export const contributionsApi = {
  getSummary: (projectId: string) =>
    api.get<ApiResponse<ContributionSummary[]>>(`/projects/${projectId}/contributions`),
}
