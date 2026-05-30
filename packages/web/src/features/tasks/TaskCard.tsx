import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '@cotask/shared'
import { PRIORITY_LABELS, PRIORITY_COLORS } from '@cotask/shared'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { formatDate, daysUntil } from '@/lib/utils'

interface TaskCardProps {
  task: Task
  onClick?: () => void
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { status: task.status } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const days = daysUntil(task.dueDate)

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`bg-white border rounded-xl p-3 cursor-pointer transition-all duration-150
        hover:border-border-strong hover:shadow-sm
        ${isDragging ? 'opacity-50 shadow-md' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-text-primary leading-snug">{task.title}</h4>
        <span
          className="shrink-0 w-2 h-2 rounded-full mt-1.5"
          style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
        />
      </div>

      {task.description && (
        <p className="text-xs text-text-secondary mt-1 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <Badge variant={task.priority === 'P0' ? 'danger' : task.priority === 'P1' ? 'warning' : 'default'}>
            {PRIORITY_LABELS[task.priority]}
          </Badge>
          {days !== null && days <= 2 && days >= 0 && (
            <Badge variant="danger">{days === 0 ? '今天截止' : `${days}天`}</Badge>
          )}
        </div>
        {task.assignee && (
          <Avatar name={task.assignee.name} src={task.assignee.avatar} size="sm" />
        )}
      </div>
    </div>
  )
}
