import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProjectsStore } from '@/features/projects/projects.store'
import { useTasksStore } from '@/features/tasks/tasks.store'
import { daysUntil, formatDate } from '@/lib/utils'

export default function DashboardPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { currentProject, fetchProject } = useProjectsStore()
  const { tasks, fetchTasks } = useTasksStore()

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId)
      fetchTasks(projectId)
    }
  }, [projectId, fetchProject, fetchTasks])

  const totalTasks = tasks.length
  const doneTasks = tasks.filter((t) => t.status === 'DONE').length
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS').length
  const days = currentProject?.deadline ? daysUntil(currentProject.deadline) : null

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {currentProject?.name ?? '项目概览'}
      </h1>
      {currentProject?.course && (
        <p className="text-text-secondary mb-6">{currentProject.course}</p>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="总任务" value={totalTasks} icon="📋" />
        <StatCard label="已完成" value={doneTasks} icon="✅" />
        <StatCard label="进行中" value={inProgressTasks} icon="🔄" />
        <StatCard
          label="剩余天数"
          value={days !== null ? (days > 0 ? days : '已截止') : '-'}
          icon="⏰"
          highlight={days !== null && days <= 3}
        />
      </div>

      {/* Progress Bar */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-text-primary">完成进度</h3>
          <span className="text-sm text-text-secondary">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5">
          <div
            className="bg-primary-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="text-xs text-text-secondary mt-2">
          {doneTasks} / {totalTasks} 个任务已完成
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Link to={`/projects/${projectId}/board`} className="btn-primary">
          查看任务看板
        </Link>
        <Link to={`/projects/${projectId}/contributions`} className="btn-secondary">
          查看贡献度
        </Link>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  highlight,
}: {
  label: string
  value: string | number
  icon: string
  highlight?: boolean
}) {
  return (
    <div className="card">
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-2xl font-bold ${highlight ? 'text-red-500' : 'text-text-primary'}`}>
        {value}
      </div>
      <div className="text-xs text-text-secondary mt-1">{label}</div>
    </div>
  )
}
