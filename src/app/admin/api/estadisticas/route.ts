import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [total, activas, vencidas, vinculadas, porCliente] = await Promise.all([
      prisma.licencia.count(),
      prisma.licencia.count({ where: { activa: true, expiraEn: { gt: new Date() } } }),
      prisma.licencia.count({ where: { OR: [{ activa: false }, { expiraEn: { lt: new Date() } }] } }),
      prisma.licencia.count({ where: { NOT: { hardwareId: null } } }),
      prisma.licencia.groupBy({
        by: ['clienteId'],
        _count: { _all: true }
      })
    ])

    return NextResponse.json({
      total,
      activas,
      vencidas,
      vinculadas,
      porCliente: porCliente.map((row) => ({
        clienteId: row.clienteId,
        cantidad: row._count._all
      }))
    })
  } catch (error) {
    console.error('Error en estadísticas:', error)
    return NextResponse.json({ error: 'Error al obtener estadísticas' }, { status: 500 })
  }
}
