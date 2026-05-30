import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useContributionsStore } from './contributions.store'
import { useProjectsStore } from '@/features/projects/projects.store'
import Avatar from '@/components/ui/Avatar'
import Spinner from '@/components/ui/Spinner'

export default function ContributionPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { summary, isLoading, fetchSummary } = useContributionsStore()
  const { currentProject, fetchProject } = useProjectsStore()

  useEffect(() => {
    if (projectId) {
      fetchSummary(projectId)
      fetchProject(projectId)
    }
  }, [projectId, fetchSummary, fetchProject])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  const totalScore = summary.reduce((sum, s) => sum + s.totalScore, 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        贡献度统计
      </h1>
      <p className="text-text-secondary mb-6">
        {currentProject?.name} · 基于任务完成情况
      </p>

      {/* Ranking */}
      <div className="card">
        <h3 className="font-semibold text-text-primary mb-4">贡献排名</h3>
        <div className="space-y-4">
          {[...summary]
            .sort((a, b) => b.totalScore - a.totalScore)
            .map((item, index) => {
              const percentage = totalScore > 0 ? (item.totalScore / totalScore) * 100 : 0
              return (
                <div key={item.userId} className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm font-medium text-text-secondary">
                    {index + 1}
                  </span>
                  <Avatar name={item.userName} src={item.userAvatar} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-text-primary truncate">
                        {item.userName}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {item.taskCompleted} 个任务 · {item.totalScore} 分
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary-500 w-12 text-right">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              )
            })}
        </div>

        {summary.length === 0 && (
          <p className="text-sm text-text-secondary text-center py-8">
            暂无贡献数据，完成任务后这里会显示统计
          </p>
        )}
      </div>
    </div>
  )
}
