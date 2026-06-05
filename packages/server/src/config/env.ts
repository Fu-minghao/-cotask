import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../../.env') })

function getEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback
  if (value === undefined) {
    throw new Error(`Missing environment variable: ${key}`)
  }
  return value
}

function validateJwtSecret(key: string, value: string): void {
  const isProd = (process.env.NODE_ENV ?? 'development') === 'production'
  if (isProd && value.length < 32) {
    throw new Error(`${key} must be at least 32 characters in production (got ${value.length})`)
  }
  if (/^(cotask|secret|password|test)/i.test(value)) {
    const msg = `${key} appears to be a placeholder value. Please generate a random secret.`
    if (isProd) throw new Error(msg)
    else console.warn(`⚠️  ${msg}`)
  }
}

const JWT_ACCESS_SECRET = getEnv('JWT_ACCESS_SECRET')
const JWT_REFRESH_SECRET = getEnv('JWT_REFRESH_SECRET')
validateJwtSecret('JWT_ACCESS_SECRET', JWT_ACCESS_SECRET)
validateJwtSecret('JWT_REFRESH_SECRET', JWT_REFRESH_SECRET)

export const env = {
  DATABASE_URL: getEnv('DATABASE_URL'),
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  PORT: parseInt(getEnv('PORT', '8000'), 10),
  NODE_ENV: getEnv('NODE_ENV', 'development'),
}
