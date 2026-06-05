import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/auth.store'

export default function ProtectedRoute() {
  const { accessToken, isLoading, isInitialized } = useAuthStore()

  // Not logged in at all
  if (!accessToken) {
    return <Navigate to="/login" replace />
  }

  // Still verifying token with server — show loading
  if (!isInitialized || isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <span>加载中...</span>
      </div>
    )
  }

  return <Outlet />
}
