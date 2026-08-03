import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clienteFilter, getClienteId } from '@/lib/tenant'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productoId, cantidad, costoUnitario } = body
    const clienteId = getClienteId(request)

    if (!productoId || cantidad < 1 || costoUnitario < 0) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }

    const producto = await prisma.producto.findFirst({
      where: { id: productoId, ...clienteFilter(clienteId) }
    })
    if (!producto) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    // Usamos una transacción para asegurar que ambas operaciones se hagan juntas
    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Sumar al stock y actualizar el costo del producto
      await tx.producto.update({
        where: { id: productoId },
        data: { 
          stock: producto.stock + cantidad,
          costo: costoUnitario 
        }
      })

      // 2. Registrar la compra en el historial
      const compra = await tx.compra.create({
        data: {
          productoId,
          cantidad,
          costoUnitario,
          costoTotal: costoUnitario * cantidad,
          clienteId
        },
        include: { producto: true }
      })

      return compra
    })

    return NextResponse.json(resultado, { status: 201 })
  } catch (error) {
    console.error('Error en compra:', error)
    return NextResponse.json({ error: 'Error al registrar la compra' }, { status: 500 })
  }
}
