import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import type { Task, TaskStatus } from '@cotask/shared'
import { TASK_STATUS_ORDER } from '@cotask/shared'
import { useTasksStore } from './tasks.store'
import KanbanColumn from './KanbanColumn'
import TaskCard from './TaskCard'

interface KanbanBoardProps {
  projectId: string
  onTaskClick?: (task: Task) => void
}

export default function KanbanBoard({ projectId, onTaskClick }: KanbanBoardProps) {
  const { tasks, moveTask } = useTasksStore()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  )

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    const overId = over.id as string

    // Determine new status
    let newStatus: TaskStatus
    if (TASK_STATUS_ORDER.includes(overId as TaskStatus)) {
      // Dropped on a column
      newStatus = overId as TaskStatus
    } else {
      // Dropped on another card - use that card's status
      const overTask = tasks.find((t) => t.id === overId)
      if (!overTask) return
      newStatus = overTask.status as TaskStatus
    }

    // Calculate new sort order
    const columnTasks = tasks
      .filter((t) => t.status === newStatus && t.id !== taskId)
      .sort((a, b) => a.sortOrder - b.sortOrder)

    let newSortOrder = 0
    if (overId !== newStatus) {
      const overIndex = columnTasks.findIndex((t) => t.id === overId)
      if (overIndex >= 0) {
        newSortOrder = columnTasks[overIndex].sortOrder
      }
    } else {
      newSortOrder = columnTasks.length > 0 ? columnTasks[columnTasks.length - 1].sortOrder + 1 : 0
    }

    moveTask(projectId, taskId, { status: newStatus, sortOrder: newSortOrder })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {TASK_STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status).sort((a, b) => a.sortOrder - b.sortOrder)}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
