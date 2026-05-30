import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Task, TaskStatus } from '@cotask/shared'
import { TASK_STATUS_LABELS } from '@cotask/shared'
import TaskCard from './TaskCard'
import { cn } from '@/lib/utils'

interface KanbanColumnProps {
  status: TaskStatus
  tasks: Task[]
  onTaskClick?: (task: Task) => void
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  TODO: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-600',
  REVIEW: 'bg-yellow-100 text-yellow-600',
  DONE: 'bg-green-100 text-green-600',
}

export default function KanbanColumn({ status, tasks, onTaskClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex-1 min-w-[260px] max-w-[320px] flex flex-col rounded-xl',
        isOver && 'bg-primary-50/50',
      )}
    >
      <div className="flex items-center gap-2 px-3 py-2 mb-2">
        <span className={cn('px-2 py-0.5 rounded-badge text-xs font-medium', STATUS_COLORS[status])}>
          {TASK_STATUS_LABELS[status]}
        </span>
        <span className="text-xs text-text-secondary">{tasks.length}</span>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-2 px-1 pb-2 min-h-[100px]">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick?.(task)} />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}
