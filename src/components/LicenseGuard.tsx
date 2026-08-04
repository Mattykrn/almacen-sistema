"use client"
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function LicenseGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loadingSubmit, setLoadingSubmit] = useState(false)

  const isAdminRoute = pathname?.startsWith('/admin') ?? false

  useEffect(() => {
    if (isAdminRoute) return
    // Verificar si ya está activado en este navegador
    const savedKey = localStorage.getItem('license_key')
    const savedHwId = localStorage.getItem('hardware_id')
    
    if (savedKey && savedHwId) {
      setIsAuthorized(true)
    }
    setIsLoading(false)
  }, [isAdminRoute])

  const handleActivate = async () => {
    setError('')
    setLoadingSubmit(true)
    
    // Generar o recuperar el ID único de este navegador (Nuestro "Hardware ID" web)
    let hwId = localStorage.getItem('hardware_id')
    if (!hwId) {
      hwId = 'WEB-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now()
      localStorage.setItem('hardware_id', hwId)
    }

    try {
      const res = await fetch('/api/licencia/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: key.trim(), hardwareId: hwId })
      })
      const data = await res.json()

      if (res.ok && data.success) {
        localStorage.setItem('license_key', key.trim())
        if (data.clienteId) localStorage.setItem('cliente_id', data.clienteId)
        setIsAuthorized(true)
      } else {
        setError(data.error || 'Licencia no válida o bloqueada.')
      }
    } catch (err) {
      setError('Error de conexión. Verificá tu internet.')
    } finally {
      setLoadingSubmit(false)
    }
  }

  if (isAdminRoute) {
    return <>{children}</>
  }

  if (isLoading) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Cargando sistema...</div>
  }

  // Si NO está autorizado, mostramos el modal de bloqueo a pantalla completa
  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 bg-gray-900/95 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md w-full border border-gray-700">
          <div className="text-center mb-6">
            <div className="text-5xl mb-2">🔒</div>
            <h2 className="text-2xl font-bold text-white">Activación Requerida</h2>
            <p className="text-gray-400 text-sm mt-2">Este sistema está protegido. Ingresá tu clave de licencia para continuar.</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Clave de Licencia</label>
              <input 
                type="text" 
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Ej: MATE-2024-PRO"
                className="w-full bg-gray-700 text-white p-3 rounded border border-gray-600 focus:border-blue-500 outline-none uppercase tracking-wider"
              />
            </div>
            
            {error && (
              <div className="bg-red-900/50 text-red-300 p-3 rounded text-sm text-center border border-red-800">
                ️ {error}
              </div>
            )}

            <button 
              onClick={handleActivate}
              disabled={loadingSubmit || !key}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white p-3 rounded font-bold transition flex items-center justify-center gap-2"
            >
              {loadingSubmit ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Validando...
                </>
              ) : '🚀 Activar Sistema'}
            </button>
          </div>
          
          <p className="text-gray-500 text-xs text-center mt-6">
            Al activar, esta licencia quedará vinculada a este dispositivo.
          </p>
        </div>
      </div>
    )
  }

  // Si está autorizado, renderizamos la app normal
  return <>{children}</>
}
