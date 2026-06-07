import { useEffect, useState } from 'react'
import { useProjectsStore } from './projects.store'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

export default function ProjectExplorePage() {
  const { exploreProjects, exploreLoading, error, fetchExploreProjects, applyToProject } = useProjectsStore()

  useEffect(() => {
    fetchExploreProjects()
  }, [fetchExploreProjects])

  if (exploreLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">{error}</p>
        <button className="btn-primary" onClick={fetchExploreProjects}>
          重试
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">项目广场</h1>
        <p className="text-sm text-text-secondary mt-1">发现并申请加入感兴趣的项目</p>
      </div>

      {exploreProjects.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🎉</p>
          <p className="text-text-secondary">暂无可发现的项目</p>
          <p className="text-sm text-text-secondary mt-1">所有项目你都已加入啦</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exploreProjects.map((project) => (
            <ProjectExploreCard key={project.id} project={project} onApply={applyToProject} />
          ))}
        </div>
      )}
    </div>
  )
}

function ProjectExploreCard({
  project,
  onApply,
}: {
  project: { id: string; name: string; course: string | null; description: string | null; memberCount?: number; taskCount?: number; completedTaskCount?: number }
  onApply: (projectId: string) => Promise<unknown>
}) {
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)

  const handleApply = async () => {
    setApplying(true)
    setApplyError(null)
    try {
      await onApply(project.id)
      setApplied(true)
    } catch (err: any) {
      setApplyError(err.response?.data?.message || '申请失败')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="card">
      <h3 className="font-semibold text-text-primary">{project.name}</h3>
      {project.course && (
        <p className="text-sm text-text-secondary mt-1">{project.course}</p>
      )}
      {project.description && (
        <p className="text-sm text-text-secondary mt-2 line-clamp-2">{project.description}</p>
      )}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-3 text-xs text-text-secondary">
          <span>👥 {project.memberCount ?? 0} 人</span>
          <span>📋 {project.completedTaskCount ?? 0}/{project.taskCount ?? 0} 完成</span>
        </div>
      </div>
      {applyError && (
        <p className="text-xs text-red-500 mt-2">{applyError}</p>
      )}
      <Button
        className="mt-3 w-full"
        loading={applying}
        disabled={applied}
        variant={applied ? 'secondary' : 'primary'}
        onClick={handleApply}
      >
        {applied ? '已申请 ✓' : '申请加入'}
      </Button>
    </div>
  )
}
