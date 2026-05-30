import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary">CoTask</h1>
          <p className="mt-2 text-sm text-text-secondary">校园小组作业协作平台</p>
        </div>
        <div className="bg-white rounded-2xl border p-6 shadow-sm">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
