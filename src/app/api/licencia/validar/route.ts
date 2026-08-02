import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { clave, hardwareId } = body

    if (!clave || !hardwareId) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
    }

    // 1. Buscar la licencia en la base de datos
    const licencia = await prisma.licencia.findUnique({ where: { clave } })

    if (!licencia) {
      return NextResponse.json({ error: 'Licencia no válida o no existe' }, { status: 404 })
    }

    // 2. Verificar si está activa y no vencida
    if (!licencia.activa || new Date(licencia.expiraEn) < new Date()) {
      return NextResponse.json({ error: 'Licencia inactiva o vencida' }, { status: 403 })
    }

    // 3. Lógica de Hardware ID Binding (El bloqueo anti-piratería)
    if (licencia.hardwareId) {
      // Si ya tiene un hardware guardado, verificamos que coincida
      if (licencia.hardwareId !== hardwareId) {
        return NextResponse.json({ 
          error: 'BLOQUEO: Esta licencia ya está registrada en otra computadora.' 
        }, { status: 403 })
      }
    } else {
      // Si es la primera vez que se usa (hardwareId es null), la "casamos" con esta PC
      await prisma.licencia.update({
        where: { id: licencia.id },
        data: { hardwareId }
      })
    }

    // 4. Si todo está bien, dejamos pasar
    return NextResponse.json({ 
      success: true, 
      message: 'Licencia válida y dispositivo autorizado.',
      expiraEn: licencia.expiraEn
    })

  } catch (error) {
    console.error('Error validando licencia:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
