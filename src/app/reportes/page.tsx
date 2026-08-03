"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function Reportes() {
  const [datos, setDatos] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargarReportes = async () => {
      const res = await apiFetch('/api/reportes', { cache: 'no-store' })
      const data = await res.json()
      setDatos(data)
      setLoading(false)
    }
    cargarReportes()
  }, [])

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Cargando reportes...</div>

  const formatearFecha = (fechaStr: string) => {
    const [year, month, day] = fechaStr.split('-')
    return `${day}/${month}`
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold">📊 Reportes y Gráficos</h1>
        <Link href="/" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition">← Volver al Inicio</Link>
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* GRÁFICO DE BARRAS CON TAILWIND */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-6">💰 Ventas de los Últimos 7 Días</h2>
          
          <div className="flex items-end justify-between gap-2 h-64 px-4">
            {datos.datosGrafico.map((dia: any, index: number) => {
              const alturaPorcentaje = (dia.total / datos.maxTotal) * 100
              return (
                <div key={index} className="flex flex-col items-center flex-1 group">
                  {/* Tooltip con el monto */}
                  <div className="mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-700 text-xs px-2 py-1 rounded whitespace-nowrap">
                    ${dia.total.toLocaleString()}
                  </div>
                  {/* La barra */}
                  <div 
                    className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all duration-500 hover:from-blue-500 hover:to-blue-300 relative"
                    style={{ height: `${Math.max(alturaPorcentaje, 2)}%` }}
                  >
                  </div>
                  {/* La fecha */}
                  <div className="mt-2 text-xs text-gray-400 font-medium">
                    {formatearFecha(dia.fecha)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* TABLA DE HISTORIAL DETALLADO */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4">📜 Historial Detallado (Últimas 100 ventas)</h2>
          
          {datos.ventas.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay ventas registradas aún</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400">
                    <th className="text-left p-3">Fecha y Hora</th>
                    <th className="text-left p-3">Producto</th>
                    <th className="text-left p-3">Cant.</th>
                    <th className="text-left p-3">Total</th>
                    <th className="text-left p-3">Método</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.ventas.map((v: any) => (
                    <tr key={v.id} className="border-b border-gray-700 hover:bg-gray-700/50 transition">
                      <td className="p-3 text-gray-400 text-sm">
                        {new Date(v.fecha).toLocaleDateString()} <br/>
                        <span className="text-xs">{new Date(v.fecha).toLocaleTimeString()}</span>
                      </td>
                      <td className="p-3 font-medium">{v.producto.nombre}</td>
                      <td className="p-3">{v.cantidad}</td>
                      <td className="p-3 text-green-400 font-bold">${v.total.toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          v.metodoPago === 'EFECTIVO' ? 'bg-blue-900/50 text-blue-300' :
                          v.metodoPago === 'TRANSFERENCIA' ? 'bg-purple-900/50 text-purple-300' :
                          'bg-green-900/50 text-green-300'
                        }`}>
                          {v.metodoPago}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
