import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/auth.store'
import AuthLayout from '@/components/layout/AuthLayout'
import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'

import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Home from '@/pages/Home'
import ProjectExplorePage from '@/features/projects/ProjectExplorePage'
import ProjectDashboard from '@/pages/ProjectDashboard'
import TaskBoard from '@/pages/TaskBoard'
import Contributions from '@/pages/Contributions'
import Discussion from '@/pages/Discussion'
import NotFound from '@/pages/NotFound'

export default function App() {
  const { accessToken, fetchMe } = useAuthStore()

  useEffect(() => {
    if (accessToken) {
      fetchMe()
    }
  }, [accessToken, fetchMe])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<ProjectExplorePage />} />
            <Route path="/projects/:projectId" element={<ProjectDashboard />} />
            <Route path="/projects/:projectId/board" element={<TaskBoard />} />
            <Route path="/projects/:projectId/contributions" element={<Contributions />} />
            <Route path="/projects/:projectId/discussion" element={<Discussion />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
