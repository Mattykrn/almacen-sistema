const { PrismaClient } = require('@prisma/client')
const crypto = require('crypto')
require('dotenv').config()

const prisma = new PrismaClient()

function generarClave() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 4; i++) s += chars[crypto.randomInt(chars.length)]
  return `${s}-2024-PRO`
}

async function main() {
  const clave = generarClave()

  const licencia = await prisma.licencia.create({
    data: {
      clave,
      hardwareId: null,
      clienteId: null,
      activa: true,
      expiraEn: new Date('2030-12-31')
    }
  })

  console.log('✅ Licencia creada exitosamente:')
  console.log('   - clave:', licencia.clave)
  console.log('   - hardwareId:', licencia.hardwareId ?? '(sin vincular)')
  console.log('   - clienteId:', licencia.clienteId ?? '(ninguno)')
  console.log('   - activa:', licencia.activa)
  console.log('   - expiraEn:', licencia.expiraEn.toISOString())
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
