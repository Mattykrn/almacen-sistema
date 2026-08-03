"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function CierreCaja() {
  const [datos, setDatos] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [cerrando, setCerrando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargarDatos = async () => {
    const res = await apiFetch('/api/cierre')
    const data = await res.json()
    setDatos(data)
    setLoading(false)
  }

  useEffect(() => { cargarDatos() }, [])

  const cerrarCaja = async () => {
    if (!confirm('¿Seguro que querés cerrar la caja del día?')) return
    setCerrando(true)
    const res = await apiFetch('/api/cierre', { method: 'POST' })
    if (res.ok) {
      setMensaje('✅ Caja cerrada exitosamente')
      cargarDatos()
    } else {
      setMensaje('❌ Error al cerrar la caja')
    }
    setCerrando(false)
  }

  const descargarResumen = () => {
    if (!datos || datos.ventas.length === 0) {
      alert('No hay ventas para descargar')
      return
    }
    
    let csv = 'Producto,Cantidad,Total,Metodo de Pago,Hora\n'
    datos.ventas.forEach((v: any) => {
      csv += v.producto.nombre + ',' + v.cantidad + ',' + v.total + ',' + v.metodoPago + ',' + new Date(v.fecha).toLocaleTimeString() + '\n'
    })
    csv += '\nRESUMEN\n'
    csv += 'Total Vendido,,' + datos.totalVentas + ',,\n'
    csv += 'Efectivo,,' + datos.totalEfectivo + ',,\n'
    csv += 'Transferencia,,' + datos.totalTransferencia + ',,\n'
    csv += 'Cantidad de Ventas,' + datos.cantidadVentas + ',,,\n'

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'cierre_caja_' + new Date().toISOString().split('T')[0] + '.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Cargando...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold">📊 Cierre de Caja</h1>
        <div className="flex gap-2">
          <Link href="/historial" className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded transition"> Historial</Link>
          <Link href="/ventas" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition">← Volver a Ventas</Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-6">💰 Resumen del Día</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-green-500">
              <p className="text-gray-400 text-sm">Total Vendido</p>
              <p className="text-3xl font-bold text-green-400">${datos.totalVentas.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-blue-500">
              <p className="text-gray-400 text-sm">💵 Efectivo</p>
              <p className="text-3xl font-bold text-blue-400">${datos.totalEfectivo.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-purple-500">
              <p className="text-gray-400 text-sm"> Transferencia</p>
              <p className="text-3xl font-bold text-purple-400">${datos.totalTransferencia.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-gray-700 p-4 rounded-lg text-center mb-6">
            <p className="text-gray-400">Cantidad de ventas realizadas</p>
            <p className="text-4xl font-bold">{datos.cantidadVentas}</p>
          </div>
          <button onClick={descargarResumen} disabled={datos.ventas.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-3 rounded font-bold text-lg transition mb-6">
            📥 Descargar Resumen en CSV (Excel)
          </button>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">📋 Detalle de Ventas</h2>
          {datos.ventas.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No hay ventas registradas hoy</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400">
                    <th className="text-left p-3">Producto</th>
                    <th className="text-left p-3">Cantidad</th>
                    <th className="text-left p-3">Total</th>
                    <th className="text-left p-3">Método</th>
                    <th className="text-left p-3">Hora</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.ventas.map((v: any) => (
                    <tr key={v.id} className="border-b border-gray-700">
                      <td className="p-3 font-medium">{v.producto.nombre}</td>
                      <td className="p-3">{v.cantidad}</td>
                      <td className="p-3">${v.total}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs ${
                          v.metodoPago === 'EFECTIVO' ? 'bg-blue-900 text-blue-200' :
                          v.metodoPago === 'TRANSFERENCIA' ? 'bg-purple-900 text-purple-200' :
                          'bg-green-900 text-green-200'
                        }`}>
                          {v.metodoPago}
                        </span>
                      </td>
                      <td className="p-3 text-gray-400">{new Date(v.fecha).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {datos.ventas.length > 0 && (
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg text-center">
            <h3 className="text-xl font-semibold mb-4">¿Terminaste de vender por hoy?</h3>
            {mensaje && (
              <div className={`p-4 rounded mb-4 ${mensaje.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                {mensaje}
              </div>
            )}
            <button onClick={cerrarCaja} disabled={cerrando} className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-8 py-4 rounded font-bold text-xl transition">
              {cerrando ? 'Cerrando...' : '🔒 CERRAR CAJA DEL DÍA'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
