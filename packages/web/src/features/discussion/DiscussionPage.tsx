import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useDiscussionStore } from './discussion.store'
import { useAuthStore } from '@/features/auth/auth.store'
import Avatar from '@/components/ui/Avatar'
import Spinner from '@/components/ui/Spinner'

export default function DiscussionPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { messages, isLoading, fetchMessages, sendMessage, setupSocket, cleanupSocket } =
    useDiscussionStore()
  const user = useAuthStore((s) => s.user)
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!projectId) return
    fetchMessages(projectId)
    setupSocket(projectId)
    return () => cleanupSocket()
  }, [projectId, fetchMessages, setupSocket, cleanupSocket])

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    sendMessage(input)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-white">
        <h1 className="text-lg font-bold text-text-primary">小组讨论</h1>
        <p className="text-xs text-text-secondary mt-0.5">仅项目成员可见</p>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-surface">
        {messages.length === 0 && (
          <div className="text-center text-text-secondary text-sm py-12">
            还没有消息，快来发起讨论吧 💬
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === user?.id
          return (
            <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
              {!isMe && (
                <Avatar
                  name={msg.user.name}
                  src={msg.user.avatar}
                  size="sm"
                  className="flex-shrink-0 mt-0.5"
                />
              )}
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <p className="text-xs text-text-secondary mb-1">{msg.user.name}</p>
                )}
                <div
                  className={`px-3 py-2 rounded-xl text-sm whitespace-pre-wrap break-words ${
                    isMe
                      ? 'bg-primary text-white rounded-tr-sm'
                      : 'bg-white border text-black rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                </div>
                <p className={`text-[10px] text-text-secondary mt-1 ${isMe ? 'text-right' : ''}`}>
                  {new Date(msg.createdAt).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t bg-white">
        <div className="flex gap-2">
          <textarea
            className="input flex-1 resize-none"
            rows={1}
            placeholder="输入消息，按 Enter 发送..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="btn-primary px-4"
            onClick={handleSend}
            disabled={!input.trim()}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}
