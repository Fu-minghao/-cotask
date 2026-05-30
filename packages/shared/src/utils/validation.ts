export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6
}

export function isValidInviteCode(code: string): boolean {
  return /^[A-Za-z0-9]{6,8}$/.test(code)
}
