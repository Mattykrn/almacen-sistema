import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items, metodoPago, montoEfectivo, montoTransferencia } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No hay productos en la venta' }, { status: 400 })
    }

    const resultado = await prisma.$transaction(async (tx) => {
      let totalGeneral = 0
      const ventasCreadas = []

      for (const item of items) {
        const producto = await tx.producto.findUnique({ where: { id: item.productoId } })
        if (!producto) throw new Error(`Producto no encontrado: ${item.productoId}`)
        if (producto.stock < item.cantidad) throw new Error(`Stock insuficiente para ${producto.nombre}`)

        await tx.producto.update({
          where: { id: item.productoId },
          data: { stock: producto.stock - item.cantidad }
        })

        const subtotal = producto.precio * item.cantidad
        totalGeneral += subtotal

        const venta = await tx.venta.create({
          data: {
            productoId: item.productoId,
            cantidad: item.cantidad,
            total: subtotal,
            metodoPago: metodoPago || 'EFECTIVO',
            montoEfectivo: metodoPago === 'EFECTIVO' ? subtotal : (montoEfectivo || 0),
            montoTransferencia: metodoPago === 'TRANSFERENCIA' ? subtotal : (montoTransferencia || 0)
          }
        })

        ventasCreadas.push({
          ...venta,
          nombreProducto: producto.nombre,
          precioUnitario: producto.precio
        })
      }

      return { ventas: ventasCreadas, totalGeneral }
    })

    return NextResponse.json(resultado, { status: 201 })
  } catch (error) {
    console.error('Error en venta:', error)
    return NextResponse.json({ error: error.message || 'Error al procesar la venta' }, { status: 500 })
  }
}
