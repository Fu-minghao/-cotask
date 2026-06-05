import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Task, CreateTaskInput } from '@cotask/shared'
import { useTasksStore } from './tasks.store'
import { useProjectsStore } from '@/features/projects/projects.store'
import KanbanBoard from './KanbanBoard'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'

export default function TaskBoardPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { tasks, isLoading, fetchTasks, createTask, joinProjectRoom, leaveProjectRoom } = useTasksStore()
  const { currentProject, fetchProject } = useProjectsStore()
  const [showCreate, setShowCreate] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  useEffect(() => {
    if (projectId) {
      fetchTasks(projectId)
      fetchProject(projectId)
      joinProjectRoom(projectId)
    }
    return () => {
      if (projectId) {
        leaveProjectRoom(projectId)
      }
    }
  }, [projectId, fetchTasks, fetchProject, joinProjectRoom, leaveProjectRoom])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {currentProject?.name ?? '任务看板'}
          </h1>
          <p className="text-sm text-text-secondary mt-1">拖拽任务卡片来更新状态</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>新建任务</Button>
      </div>

      <KanbanBoard projectId={projectId!} onTaskClick={setSelectedTask} />

      <CreateTaskModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        projectId={projectId!}
        onCreate={createTask}
      />

      {selectedTask && (
        <Modal open={!!selectedTask} onClose={() => setSelectedTask(null)} title={selectedTask.title}>
          <div className="space-y-3">
            {selectedTask.description && (
              <p className="text-sm text-text-secondary">{selectedTask.description}</p>
            )}
            <div className="text-xs text-text-secondary">
              创建于 {new Date(selectedTask.createdAt).toLocaleDateString('zh-CN')}
            </div>
            <div className="flex justify-end">
              <Button variant="ghost" onClick={() => setSelectedTask(null)}>关闭</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function CreateTaskModal({
  open,
  onClose,
  projectId,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  projectId: string
  onCreate: (projectId: string, data: CreateTaskInput) => Promise<Task>
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onCreate(projectId, { title, description: description || undefined })
      setTitle('')
      setDescription('')
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="新建任务">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="task-title"
          label="任务标题"
          placeholder="任务名称"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <div>
          <label htmlFor="task-desc" className="block text-sm font-medium text-text-primary mb-1.5">
            描述（可选）
          </label>
          <textarea
            id="task-desc"
            className="input min-h-[80px] resize-none"
            placeholder="任务详细描述..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>取消</Button>
          <Button type="submit" loading={loading}>创建</Button>
        </div>
      </form>
    </Modal>
  )
}
