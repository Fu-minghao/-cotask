import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from './auth.store'
import { isValidPassword } from '@cotask/shared'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuthStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [school, setSchool] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isValidPassword(password)) {
      setError('密码至少 8 位，需包含大小写字母和数字')
      return
    }

    setLoading(true)
    try {
      await register({ name, email, password, school: school || undefined })
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold text-text-primary text-center">注册</h2>
      {error && <p className="text-sm text-red-500 text-center">{error}</p>}
      <Input
        id="name"
        label="姓名"
        placeholder="你的名字"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <Input
        id="email"
        label="邮箱"
        type="email"
        placeholder="you@school.edu"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Input
        id="password"
        label="密码"
        type="password"
        placeholder="至少 8 位，需包含大小写字母和数字"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
      />
      <Input
        id="school"
        label="学校（可选）"
        placeholder="你的学校"
        value={school}
        onChange={(e) => setSchool(e.target.value)}
      />
      <Button type="submit" className="w-full" loading={loading}>
        注册
      </Button>
      <p className="text-sm text-center text-text-secondary">
        已有账号？{' '}
        <Link to="/login" className="text-primary-500 font-medium hover:underline">
          登录
        </Link>
      </p>
    </form>
  )
}
