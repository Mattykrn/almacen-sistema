import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ADMIN_SESSION_COOKIE, verifySession } from '@/lib/admin-auth'

const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000

const loginAttempts = new Map<string, { count: number; resetAt: number }>()

function getIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

function handleLoginRateLimit(request: NextRequest) {
  const ip = getIp(request)
  const now = Date.now()
  let record = loginAttempts.get(ip)
  if (!record || now >= record.resetAt) {
    record = { count: 0, resetAt: now + WINDOW_MS }
    loginAttempts.set(ip, record)
  }
  record.count += 1
  if (record.count > MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: 'Demasiados intentos fallidos. Intentá de nuevo en 15 minutos.' },
      { status: 429 }
    )
  }
  return NextResponse.next()
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin/api/login') {
    if (request.method === 'POST') return handleLoginRateLimit(request)
    return NextResponse.next()
  }

  if (!pathname.startsWith('/admin')) return NextResponse.next()

  const isLoginPage = pathname === '/admin/login'
  const hasSession = verifySession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)

  if (!hasSession) {
    if (pathname.startsWith('/admin/api')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }
    if (!isLoginPage) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    return NextResponse.next()
  }

  if (isLoginPage) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
