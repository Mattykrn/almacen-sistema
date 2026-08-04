import { NextResponse } from 'next/server'
import { ADMIN_SESSION_COOKIE, checkCredentials, signSession } from '@/lib/admin-auth'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const user = typeof body?.user === 'string' ? body.user : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!checkCredentials(user, password)) {
    return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
  }

  const response = NextResponse.json({ success: true })
  response.cookies.set(ADMIN_SESSION_COOKIE, signSession(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 8 * 60 * 60
  })
  return response
}
