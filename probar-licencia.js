async function probar(clave, hardwareId, nombrePrueba) {
  console.log(`\n🧪 Probando: ${nombrePrueba}`)
  try {
    const res = await fetch('http://localhost:3000/api/licencia/validar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clave, hardwareId })
    })
    const data = await res.json()
    console.log('➡️ Respuesta del servidor:', JSON.stringify(data, null, 2))
  } catch (error) {
    console.error('❌ Error de conexión (¿Está corriendo npm run dev?):', error.message)
  }
}

// Prueba A: Tu PC legítima
probar('MATE-2024-PRO', 'fdcb5067795f7d62cb0594e5df382e2fa41721fcb7b6629e486c59829c792d30', 'PC del Dueño (Legítima)')

// Prueba B: La PC del cuñado
setTimeout(() => {
  probar('MATE-2024-PRO', 'PC-DEL-CUNADO-FALSA-123', 'PC del Cuñado (Pirata)')
}, 1000)
