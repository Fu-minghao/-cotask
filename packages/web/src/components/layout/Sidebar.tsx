import { NavLink, useParams } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { label: '概览', path: '', icon: '📊' },
  { label: '任务看板', path: '/board', icon: '📋' },
  { label: '贡献度', path: '/contributions', icon: '🏆' },
  { label: '小组讨论', path: '/discussion', icon: '💬' },
]

export default function Sidebar() {
  const { projectId } = useParams<{ projectId: string }>()

  return (
    <aside className="w-56 border-r bg-white flex flex-col h-full">
      <div className="p-4 border-b">
        <NavLink to="/" className="text-sm text-text-secondary hover:text-text-primary">
          ← 返回项目列表
        </NavLink>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={`/projects/${projectId}${item.path}`}
            end={item.path === ''}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary',
              )
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
