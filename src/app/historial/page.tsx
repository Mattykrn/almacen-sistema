"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function Historial() {
  const [cierres, setCierres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargarHistorial = async () => {
      const res = await apiFetch('/api/cierre?historial=true')
      const data = await res.json()
      setCierres(data)
      setLoading(false)
    }
    cargarHistorial()
  }, [])

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Cargando...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold">📅 Historial de Cierres</h1>
        <Link href="/cierre" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition">← Volver a Cierre</Link>
      </div>

      <div className="max-w-4xl mx-auto">
        {cierres.length === 0 ? (
          <div className="bg-gray-800 p-8 rounded-lg text-center">
            <p className="text-gray-400 text-lg">No hay cierres de caja registrados</p>
            <p className="text-gray-500 text-sm mt-2">Los cierres aparecerán aquí después de cerrar la caja del día</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cierres.map((cierre: any) => (
              <div key={cierre.id} className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">
                      📅 {new Date(cierre.fecha).toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </h3>
                    <p className="text-gray-400 text-sm">{new Date(cierre.fecha).toLocaleTimeString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded text-sm font-semibold ${cierre.cerrado ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'}`}>
                    {cierre.cerrado ? '✅ Cerrado' : '⏳ Abierto'}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-700 p-3 rounded">
                    <p className="text-gray-400 text-xs">Total Vendido</p>
                    <p className="text-xl font-bold text-green-400">${cierre.totalVentas.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-700 p-3 rounded">
                    <p className="text-gray-400 text-xs">Efectivo</p>
                    <p className="text-xl font-bold text-blue-400">${cierre.totalEfectivo.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-700 p-3 rounded">
                    <p className="text-gray-400 text-xs">Transferencia</p>
                    <p className="text-xl font-bold text-purple-400">${cierre.totalTransferencia.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-700 p-3 rounded">
                    <p className="text-gray-400 text-xs">Ventas</p>
                    <p className="text-xl font-bold">{cierre.cantidadVentas}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
