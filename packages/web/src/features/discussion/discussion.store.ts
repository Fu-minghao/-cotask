import { create } from 'zustand'
import type { DiscussionMessage } from '@cotask/shared'
import { discussionApi } from './discussion.api'
import { getSocket } from '@/lib/socket'

interface DiscussionState {
  messages: DiscussionMessage[]
  isLoading: boolean
  projectId: string | null
  fetchMessages: (projectId: string) => Promise<void>
  sendMessage: (content: string) => void
  setupSocket: (projectId: string) => void
  cleanupSocket: () => void
}

export const useDiscussionStore = create<DiscussionState>((set, get) => ({
  messages: [],
  isLoading: false,
  projectId: null,

  fetchMessages: async (projectId) => {
    set({ isLoading: true, projectId })
    try {
      const res = await discussionApi.getMessages(projectId, 50)
      set({ messages: res.data.data ?? [], isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  sendMessage: (content) => {
    const { projectId } = get()
    if (!projectId || !content.trim()) return
    const socket = getSocket()
    if (!socket) return
    socket.emit('discussion:send', { projectId, content: content.trim() })
  },

  setupSocket: (projectId) => {
    const socket = getSocket()
    if (!socket) return

    // Ensure joined project room
    socket.emit('join:project', projectId)

    socket.on('discussion:new', (data: { projectId: string; message: DiscussionMessage }) => {
      if (data.projectId !== projectId) return
      set((s) => {
        // Avoid duplicates
        if (s.messages.some((m) => m.id === data.message.id)) return s
        return { messages: [...s.messages, data.message] }
      })
    })
  },

  cleanupSocket: () => {
    const socket = getSocket()
    if (socket) {
      socket.off('discussion:new')
    }
    set({ messages: [], projectId: null })
  },
}))
