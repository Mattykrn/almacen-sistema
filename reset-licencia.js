const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.licencia.update({
    where: { clave: 'MATE-2024-PRO' },
    data: { hardwareId: null } // Le quitamos el ID de la terminal
  })
  console.log('✅ ¡Licencia "MATE-2024-PRO" liberada! Ahora el navegador puede activarla.')
}

main()
  .catch(e => console.error(e))
  .finally(async () => { await prisma.$disconnect() })
