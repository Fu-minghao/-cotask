import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProjectsStore } from './projects.store'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import { formatDate, daysUntil } from '@/lib/utils'

export default function ProjectListPage() {
  const { projects, isLoading, error, fetchProjects, createProject, joinProject } = useProjectsStore()
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  if (isLoading) {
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
        <button className="btn-primary" onClick={fetchProjects}>
          重试
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-text-primary">我的项目</h1>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowJoin(true)}>
            加入项目
          </Button>
          <Button onClick={() => setShowCreate(true)}>创建项目</Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-secondary mb-4">还没有项目</p>
          <Button onClick={() => setShowCreate(true)}>创建第一个项目</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const days = daysUntil(project.deadline)
            return (
              <Link key={project.id} to={`/projects/${project.id}`} className="card group">
                <h3 className="font-semibold text-text-primary group-hover:text-primary-500 transition-colors">
                  {project.name}
                </h3>
                {project.course && (
                  <p className="text-sm text-text-secondary mt-1">{project.course}</p>
                )}
                <div className="flex items-center gap-4 mt-4 text-xs text-text-secondary">
                  <span>👥 {project.memberCount} 人</span>
                  <span>📋 {project.completedTaskCount}/{project.taskCount} 完成</span>
                  {days !== null && (
                    <span className={days < 3 ? 'text-red-500 font-medium' : ''}>
                      ⏰ {days > 0 ? `${days} 天后截止` : '已截止'}
                    </span>
                  )}
                </div>
              </Link>
            )
          })}

          <button
            onClick={() => setShowCreate(true)}
            className="card border-dashed flex items-center justify-center min-h-[140px]
                       text-text-secondary hover:text-primary-500 hover:border-primary-500 transition-colors"
          >
            + 创建新项目
          </button>
        </div>
      )}

      <CreateProjectModal open={showCreate} onClose={() => setShowCreate(false)} onCreate={createProject} />
      <JoinProjectModal open={showJoin} onClose={() => setShowJoin(false)} onJoin={joinProject} />
    </div>
  )
}

function CreateProjectModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (data: CreateProjectInput) => Promise<Project>
}) {
  const [name, setName] = useState('')
  const [course, setCourse] = useState('')
  const [deadline, setDeadline] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onCreate({
        name,
        course: course || undefined,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
      })
      setName('')
      setCourse('')
      setDeadline('')
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="创建项目">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="project-name"
          label="项目名称"
          placeholder="如：软件工程大作业"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          id="course"
          label="课程名称（可选）"
          placeholder="如：软件工程"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        />
        <Input
          id="deadline"
          label="截止日期（可选）"
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>取消</Button>
          <Button type="submit" loading={loading}>创建</Button>
        </div>
      </form>
    </Modal>
  )
}

function JoinProjectModal({
  open,
  onClose,
  onJoin,
}: {
  open: boolean
  onClose: () => void
  onJoin: (code: string) => Promise<Project>
}) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setJoinError(null)
    try {
      await onJoin(code)
      setCode('')
      setJoinError(null)
      onClose()
    } catch (err: any) {
      setJoinError(err.response?.data?.message || '加入失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="加入项目">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="invite-code"
          label="邀请码"
          placeholder="输入项目邀请码"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        {joinError && (
          <p className="text-sm text-red-500">{joinError}</p>
        )}
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>取消</Button>
          <Button type="submit" loading={loading}>加入</Button>
        </div>
      </form>
    </Modal>
  )
}

import type { CreateProjectInput, Project } from '@cotask/shared'
