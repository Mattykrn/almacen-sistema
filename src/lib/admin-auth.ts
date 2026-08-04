import crypto from 'node:crypto'

const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60

export const ADMIN_SESSION_COOKIE = 'admin_session'

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? ''
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest()
  const hb = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

export function checkCredentials(user: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USER ?? ''
  const expectedPassword = process.env.ADMIN_PASSWORD ?? ''
  if (!expectedUser || !expectedPassword) return false
  return safeEqual(user, expectedUser) && safeEqual(password, expectedPassword)
}

export function signSession(): string {
  const payload = Buffer.from(
    JSON.stringify({ v: 'admin', exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 })
  ).toString('base64url')
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex')
  return `${payload}.${sig}`
}

export function verifySession(token: string | undefined | null): boolean {
  if (!token || !getSecret()) return false
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return false
  const expected = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex')
  const sigBuf = Buffer.from(sig, 'hex')
  const expectedBuf = Buffer.from(expected, 'hex')
  if (sigBuf.length !== expectedBuf.length) return false
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof data.v !== 'string' || data.v !== 'admin') return false
    if (typeof data.exp !== 'number' || Date.now() > data.exp) return false
    return true
  } catch {
    return false
  }
}
