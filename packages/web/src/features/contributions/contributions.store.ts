import { create } from 'zustand'
import type { ContributionSummary } from '@cotask/shared'
import { contributionsApi } from './contributions.api'

interface ContributionsState {
  summary: ContributionSummary[]
  isLoading: boolean
  fetchSummary: (projectId: string) => Promise<void>
}

export const useContributionsStore = create<ContributionsState>((set) => ({
  summary: [],
  isLoading: false,

  fetchSummary: async (projectId) => {
    set({ isLoading: true })
    try {
      const res = await contributionsApi.getSummary(projectId)
      set({ summary: res.data.data ?? [], isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },
}))
