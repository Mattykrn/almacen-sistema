import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clienteFilter, getClienteId } from '@/lib/tenant'

export async function GET(request: Request) {
  try {
    const productos = await prisma.producto.findMany({
      where: clienteFilter(getClienteId(request)),
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(productos)
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener productos' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nombre, categoria, precio, stock } = body
    const producto = await prisma.producto.create({
      data: {
        nombre,
        categoria,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        clienteId: getClienteId(request)
      }
    })
    return NextResponse.json(producto, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Error al crear producto' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, nombre, categoria, precio, stock } = body
    const clienteId = getClienteId(request)

    const resultado = await prisma.producto.updateMany({
      where: { id, ...clienteFilter(clienteId) },
      data: { nombre, categoria, precio: parseFloat(precio), stock: parseInt(stock) }
    })

    if (resultado.count === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    const producto = await prisma.producto.findFirst({ where: { id } })
    return NextResponse.json(producto)
  } catch (error) {
    return NextResponse.json({ error: 'Error al actualizar producto' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    const clienteId = getClienteId(request)
    const resultado = await prisma.producto.deleteMany({
      where: { id, ...clienteFilter(clienteId) }
    })

    if (resultado.count === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Error al eliminar' }, { status: 500 })
  }
}
