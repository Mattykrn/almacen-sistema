import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generarClave(): string {
  const seg = (len: number) =>
    Array.from({ length: len }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')
  return `${seg(4)}-${seg(4)}-PRO`
}

function parseExpiraEn(value: unknown): Date | null {
  if (typeof value === 'number' && value > 0) {
    return new Date(Date.now() + value * 24 * 60 * 60 * 1000)
  }
  if (typeof value === 'string' && value.trim()) {
    const date = new Date(value)
    if (!isNaN(date.getTime())) return date
  }
  return null
}

function normalizeClave(value: unknown): string {
  return String(value ?? '').trim().toUpperCase()
}

export async function GET() {
  try {
    const licencias = await prisma.licencia.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(licencias)
  } catch (error) {
    console.error('Error listando licencias:', error)
    return NextResponse.json({ error: 'Error al obtener licencias' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const clave = normalizeClave(body?.clave) || generarClave()
    const expiraEn = parseExpiraEn(body?.expiraEn) ?? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    const activa = body?.activa !== false
    const clienteId = typeof body?.clienteId === 'string' && body.clienteId.trim() ? body.clienteId.trim() : null
    const hardwareId = typeof body?.hardwareId === 'string' && body.hardwareId.trim() ? body.hardwareId.trim() : null

    const licencia = await prisma.licencia.create({
      data: { clave, expiraEn, activa, clienteId, hardwareId }
    })
    return NextResponse.json(licencia, { status: 201 })
  } catch (error) {
    console.error('Error creando licencia:', error)
    return NextResponse.json({ error: 'Error al crear licencia' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const { id } = body ?? {}
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    const data: Record<string, unknown> = {}

    if (body.clave !== undefined) data.clave = normalizeClave(body.clave)
    if (body.expiraEn !== undefined) {
      const expiraEn = parseExpiraEn(body.expiraEn)
      if (expiraEn) data.expiraEn = expiraEn
    }
    if (body.activa !== undefined) data.activa = body.activa === true
    if (body.clienteId !== undefined) {
      data.clienteId = typeof body.clienteId === 'string' && body.clienteId.trim() ? body.clienteId.trim() : null
    }
    if (body.resetHardware === true) {
      data.hardwareId = null
    } else if (body.hardwareId !== undefined) {
      data.hardwareId = typeof body.hardwareId === 'string' && body.hardwareId.trim() ? body.hardwareId.trim() : null
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'Sin campos para actualizar' }, { status: 400 })
    }

    const resultado = await prisma.licencia.update({ where: { id }, data })
    return NextResponse.json(resultado)
  } catch (error) {
    console.error('Error actualizando licencia:', error)
    return NextResponse.json({ error: 'Error al actualizar licencia' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    await prisma.licencia.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error eliminando licencia:', error)
    return NextResponse.json({ error: 'Error al eliminar licencia' }, { status: 500 })
  }
}
