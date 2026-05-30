import { useAuthStore } from '@/features/auth/auth.store'
import Avatar from '@/components/ui/Avatar'

export default function TopBar() {
  const { user, logout } = useAuthStore()

  return (
    <header className="h-14 border-b bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="text-lg font-bold text-primary-500">CoTask</div>

      <div className="flex items-center gap-3">
        {user && (
          <>
            <span className="text-sm text-text-secondary">{user.name}</span>
            <Avatar name={user.name} src={user.avatar} size="sm" />
            <button
              onClick={logout}
              className="text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              退出
            </button>
          </>
        )}
      </div>
    </header>
  )
}
