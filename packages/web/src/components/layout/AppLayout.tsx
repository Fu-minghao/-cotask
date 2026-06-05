import { Outlet, useMatch } from 'react-router-dom'
import TopBar from './TopBar'
import Sidebar from '../sidebar/Sidebar'

export default function AppLayout() {
  const isProjectPage = useMatch('/projects/:projectId')

  return (
    <div className="min-h-screen bg-surface">
      <TopBar />
      {isProjectPage ? (
        <div className="flex">
          <Sidebar />
          <main className="flex-1 px-6 py-8">
            <Outlet />
          </main>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Outlet />
        </main>
      )}
    </div>
  )
}
