import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clienteFilter, getClienteId } from '@/lib/tenant'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const historial = searchParams.get('historial')
    const clienteId = getClienteId(request)

    if (historial === 'true') {
      const cierres = await prisma.cierreCaja.findMany({
        where: clienteFilter(clienteId),
        orderBy: { fecha: 'desc' }
      })
      return NextResponse.json(cierres)
    }

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const ventasHoy = await prisma.venta.findMany({
      where: { fecha: { gte: hoy }, ...clienteFilter(clienteId) },
      include: { producto: true }
    })

    const totalVentas = ventasHoy.reduce((acc, v) => acc + v.total, 0)
    const totalEfectivo = ventasHoy.reduce((acc, v) => acc + v.montoEfectivo, 0)
    const totalTransferencia = ventasHoy.reduce((acc, v) => acc + v.montoTransferencia, 0)

    return NextResponse.json({
      ventas: ventasHoy,
      totalVentas,
      totalEfectivo,
      totalTransferencia,
      cantidadVentas: ventasHoy.length
    })
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener datos' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const clienteId = getClienteId(request)
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const ventasHoy = await prisma.venta.findMany({
      where: { fecha: { gte: hoy }, ...clienteFilter(clienteId) }
    })

    const totalVentas = ventasHoy.reduce((acc, v) => acc + v.total, 0)
    const totalEfectivo = ventasHoy.reduce((acc, v) => acc + v.montoEfectivo, 0)
    const totalTransferencia = ventasHoy.reduce((acc, v) => acc + v.montoTransferencia, 0)

    const cierre = await prisma.cierreCaja.create({
      data: {
        totalVentas,
        totalEfectivo,
        totalTransferencia,
        cantidadVentas: ventasHoy.length,
        cerrado: true,
        clienteId
      }
    })

    return NextResponse.json(cierre, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Error al cerrar caja' }, { status: 500 })
  }
}
