const { PrismaClient } = require('@prisma/client')
require('dotenv').config()

const prisma = new PrismaClient()

async function main() {
  const licencia = await prisma.licencia.update({
    where: { clave: 'MATE-2024-PRO' },
    data: { hardwareId: null, activa: true, clienteId: null }
  })

  console.log('✅ Licencia MATE-2024-PRO reseteada:')
  console.log('   - hardwareId:', licencia.hardwareId ?? '(liberada / null)')
  console.log('   - activa:', licencia.activa)
  console.log('   - clienteId:', licencia.clienteId ?? '(ninguno)')
  console.log('   - expiraEn:', licencia.expiraEn.toISOString())
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
