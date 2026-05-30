import type { ApiResponse } from '@cotask/shared'

export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return { code: 0, message, data }
}

export function error(message: string, code = -1): ApiResponse<null> {
  return { code, message, data: null }
}
