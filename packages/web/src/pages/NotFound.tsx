import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-text-primary mb-4">404</h1>
        <p className="text-text-secondary mb-6">页面不存在</p>
        <Link to="/" className="btn-primary">
          返回首页
        </Link>
      </div>
    </div>
  )
}
