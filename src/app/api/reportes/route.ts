import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clienteFilter, getClienteId } from '@/lib/tenant'

export async function GET(request: Request) {
  try {
    const ventas = await prisma.venta.findMany({
      where: clienteFilter(getClienteId(request)),
      orderBy: { fecha: 'desc' },
      include: { producto: true },
      take: 100
    })

    // Agrupar ventas por día (últimos 7 días)
    const hoy = new Date()
    const ultimos7Dias: Record<string, { total: number; ganancia: number; fecha: string }> = {}
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(hoy)
      d.setDate(d.getDate() - i)
      const fechaStr = d.toISOString().split('T')[0]
      ultimos7Dias[fechaStr] = { total: 0, ganancia: 0, fecha: fechaStr }
    }

    // Calcular totales y ganancias
    let totalIngresos = 0
    let totalCostos = 0
    let totalGanancia = 0

    ventas.forEach(v => {
      const fechaStr = new Date(v.fecha).toISOString().split('T')[0]
      const costoProducto = v.producto.costo || 0
      const gananciaUnitaria = v.total - (costoProducto * v.cantidad)
      
      if (ultimos7Dias[fechaStr]) {
        ultimos7Dias[fechaStr].total += v.total
        ultimos7Dias[fechaStr].ganancia += gananciaUnitaria
      }

      totalIngresos += v.total
      totalCostos += costoProducto * v.cantidad
      totalGanancia += gananciaUnitaria
    })

    const datosGrafico = Object.values(ultimos7Dias).sort((a, b) => 
      new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
    )

    const maxTotal = Math.max(...datosGrafico.map(d => d.total), 1)

    // Ranking de productos más vendidos
    const rankingProductos: Record<string, { nombre: string; cantidad: number; total: number; ganancia: number }> = {}
    ventas.forEach(v => {
      const nombre = v.producto.nombre
      if (!rankingProductos[nombre]) {
        rankingProductos[nombre] = { nombre, cantidad: 0, total: 0, ganancia: 0 }
      }
      rankingProductos[nombre].cantidad += v.cantidad
      rankingProductos[nombre].total += v.total
      rankingProductos[nombre].ganancia += v.total - ((v.producto.costo || 0) * v.cantidad)
    })

    const top5 = Object.values(rankingProductos)
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5)
      .map((item, index) => ({ ...item, posicion: index + 1 }))

    return NextResponse.json({
      ventas,
      datosGrafico,
      maxTotal,
      top5,
      resumen: {
        totalIngresos,
        totalCostos,
        totalGanancia,
        margenGanancia: totalIngresos > 0 ? ((totalGanancia / totalIngresos) * 100).toFixed(1) : 0
      }
    })
  } catch (error) {
    console.error('Error en reportes:', error)
    return NextResponse.json({ error: 'Error al obtener reportes' }, { status: 500 })
  }
}
