import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/auth.store'
import Avatar from '@/components/ui/Avatar'
import ProfileModal from '@/features/auth/ProfileModal'

export default function TopBar() {
  const { user, logout } = useAuthStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭菜单
  useEffect(() => {
    if (!menuOpen) return
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  const handleEdit = () => {
    setMenuOpen(false)
    setProfileOpen(true)
  }

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
  }

  return (
    <>
      <header className="h-14 border-b bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-lg font-bold text-primary-500">CoTask</Link>
          <Link
            to="/explore"
            className="text-sm text-text-secondary hover:text-primary-500 transition-colors"
          >
            🌐 项目广场
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div ref={menuRef} className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors"
              >
                <span className="text-sm text-text-secondary">{user.name}</span>
                <Avatar name={user.name} src={user.avatar} size="sm" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-lg border py-1 z-50">
                  <button
                    onClick={handleEdit}
                    className="w-full text-left px-4 py-2.5 text-sm text-text-primary hover:bg-gray-50 transition-colors"
                  >
                    编辑
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-gray-50 transition-colors"
                  >
                    退出登录
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  )
}
