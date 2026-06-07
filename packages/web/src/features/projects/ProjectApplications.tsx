import { useEffect } from 'react'
import { useProjectsStore } from './projects.store'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Avatar from '@/components/ui/Avatar'

export default function ProjectApplications({ projectId }: { projectId: string }) {
  const { applications, applicationsLoading, fetchApplications, approveApplication, rejectApplication } = useProjectsStore()

  useEffect(() => {
    fetchApplications(projectId)
  }, [projectId, fetchApplications])

  if (applicationsLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner size="md" />
      </div>
    )
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-text-secondary text-sm">暂无待审批的申请</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {applications.map((app) => (
        <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <Avatar name={app.user?.name ?? '?'} src={app.user?.avatar} size="sm" />
            <div>
              <p className="text-sm font-medium text-text-primary">{app.user?.name ?? '未知用户'}</p>
              <p className="text-xs text-text-secondary">申请加入项目</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => rejectApplication(projectId, app.id)}
            >
              拒绝
            </Button>
            <Button
              size="sm"
              onClick={() => approveApplication(projectId, app.id)}
            >
              同意
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
