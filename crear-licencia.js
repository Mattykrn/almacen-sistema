const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.licencia.create({
    data: {
      clave: 'MATE-2024-PRO',
      expiraEn: new Date('2030-12-31'),
      activa: true
    }
  })
  console.log('✅ ¡Licencia de prueba "MATE-2024-PRO" creada con éxito!')
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
