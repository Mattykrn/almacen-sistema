const { PrismaClient } = require('@prisma/client')
require('dotenv').config()

const prisma = new PrismaClient()

async function main() {
  const licencia = await prisma.licencia.update({
    where: { clave: 'MATE-2024-PRO' },
    data: { clienteId: 'CLIENTE-TEST-001' }
  })
  console.log('✅ Licencia actualizada:')
  console.log('   - clave:', licencia.clave)
  console.log('   - clienteId:', licencia.clienteId)
  console.log('   - expiraEn:', licencia.expiraEn.toISOString())
  console.log('   - activa:', licencia.activa)
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
