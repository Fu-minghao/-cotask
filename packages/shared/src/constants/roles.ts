export const Role = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
} as const

export type Role = (typeof Role)[keyof typeof Role]

export const ROLE_LABELS: Record<Role, string> = {
  [Role.OWNER]: '创建者',
  [Role.ADMIN]: '管理员',
  [Role.MEMBER]: '成员',
}
