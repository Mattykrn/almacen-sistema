const { PrismaClient } = require('@prisma/client')
require('dotenv').config()

const prisma = new PrismaClient()

async function main() {
  let licencia = await prisma.licencia.findUnique({ where: { clave: 'MATE-2024-PRO' } })

  if (!licencia) {
    licencia = await prisma.licencia.create({
      data: { clave: 'MATE-2024-PRO', expiraEn: new Date('2030-12-31'), activa: true }
    })
    console.log('ℹ️ La licencia no existía. Creada con expiraEn 2030-12-31.')
  }

  console.log('✅ Estado de la licencia MATE-2024-PRO:')
  console.log('   - hardwareId:', licencia.hardwareId ?? '(ninguno)')
  console.log('   - clienteId:', licencia.clienteId ?? '(ninguno)')
  console.log('   - activa:', licencia.activa)
  console.log('   - expiraEn:', licencia.expiraEn.toISOString())
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
