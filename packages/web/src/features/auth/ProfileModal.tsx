import { useState, useRef, useEffect } from 'react'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { useAuthStore } from './auth.store'

interface ProfileModalProps {
  open: boolean
  onClose: () => void
}

export default function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { user, updateProfile } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(user?.name ?? '')
  const [gender, setGender] = useState(user?.gender ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [saving, setSaving] = useState(false)

  // 打开弹窗时同步 user 数据
  useEffect(() => {
    if (open && user) {
      setName(user.name)
      setGender(user.gender ?? '')
      setPhone(user.phone ?? '')
      setAvatar(user.avatar ?? '')
    }
  }, [open, user])

  // 选择图片转 base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('头像图片不能超过 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setAvatar(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile({
        name: name.trim() || undefined,
        avatar: avatar || undefined,
        gender: gender || undefined,
        phone: phone.trim() || undefined,
      })
      onClose()
    } catch {
      // 错误由 api 拦截器处理
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="编辑个人资料" draggable>
      <div className="space-y-5">
        {/* 头像 */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="cursor-pointer group relative"
            onClick={() => fileInputRef.current?.click()}
          >
            <Avatar name={user?.name ?? '?'} src={avatar || null} size="lg" className="w-20 h-20 text-2xl" />
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-xs">更换</span>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <span className="text-xs text-text-secondary">点击头像更换，支持 JPG/PNG，不超过 2MB</span>
        </div>

        {/* 姓名 */}
        <Input
          label="姓名"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="请输入姓名"
        />

        {/* 性别 */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-primary">性别</label>
          <select
            className="input w-full"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="">保密</option>
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>

        {/* 联系电话 */}
        <Input
          label="联系电话"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="请输入手机号"
          type="tel"
        />

        {/* 按钮 */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>取消</Button>
          <Button onClick={handleSave} loading={saving}>保存</Button>
        </div>
      </div>
    </Modal>
  )
}
