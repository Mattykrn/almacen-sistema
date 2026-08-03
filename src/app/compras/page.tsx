"use client"
import { useState, useEffect, type FormEvent } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function Compras() {
  const [productos, setProductos] = useState<any[]>([])
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [costoUnitario, setCostoUnitario] = useState('')
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    apiFetch('/api/productos', { cache: 'no-store' })
      .then(r => r.json())
      .then(setProductos)
  }, [])

  const productoSeleccionado = productos.find(p => p.id === productoId)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!productoId || parseInt(cantidad) < 1 || parseFloat(costoUnitario) < 0) {
      setMensaje('❌ Por favor completá todos los campos correctamente')
      return
    }

    setLoading(true)
    setMensaje('')

    const res = await apiFetch('/api/compras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productoId,
        cantidad: parseInt(cantidad),
        costoUnitario: parseFloat(costoUnitario)
      })
    })

    const data = await res.json()

    if (res.ok) {
      setMensaje(`✅ Entrada registrada: ${cantidad} x ${data.producto.nombre} (Costo total: $${data.costoTotal})`)
      setProductoId('')
      setCantidad('1')
      setCostoUnitario('')
      // Recargar productos para ver el stock actualizado
      const resProd = await apiFetch('/api/productos', { cache: 'no-store' })
      setProductos(await resProd.json())
    } else {
      setMensaje(`❌ Error: ${data.error}`)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold">📦 Entrada de Mercadería</h1>
        <Link href="/" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition">← Volver al Inicio</Link>
      </div>

      <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-lg shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-gray-400 mb-2">Seleccionar Producto</label>
            <select 
              value={productoId} 
              onChange={e => setProductoId(e.target.value)}
              className="w-full bg-gray-700 p-4 rounded text-white border border-gray-600 focus:border-blue-500 outline-none text-lg"
              required
            >
              <option value="">-- Elegí un producto --</option>
              {productos.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nombre} (Stock actual: {p.stock})
                </option>
              ))}
            </select>
          </div>

          {productoSeleccionado && (
            <div className="bg-gray-700 p-4 rounded-lg border border-gray-600">
              <p className="text-gray-300">Categoría: <span className="text-white font-bold">{productoSeleccionado.categoria}</span></p>
              <p className="text-gray-300">Precio de venta actual: <span className="text-green-400 font-bold">${productoSeleccionado.precio}</span></p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 mb-2">Cantidad a ingresar</label>
              <input 
                type="number" 
                min="1" 
                value={cantidad} 
                onChange={e => setCantidad(e.target.value)}
                className="w-full bg-gray-700 p-4 rounded text-white border border-gray-600 focus:border-blue-500 outline-none text-lg"
                required
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-2">Costo Unitario ($)</label>
              <input 
                type="number" 
                min="0" 
                step="0.01"
                value={costoUnitario} 
                onChange={e => setCostoUnitario(e.target.value)}
                className="w-full bg-gray-700 p-4 rounded text-white border border-gray-600 focus:border-blue-500 outline-none text-lg"
                required
              />
            </div>
          </div>

          {productoSeleccionado && costoUnitario && cantidad && (
            <div className="bg-blue-900/30 border border-blue-700 p-4 rounded-lg text-center">
              <p className="text-blue-200">Costo Total de la Entrada:</p>
              <p className="text-3xl font-bold text-blue-400">${(parseFloat(costoUnitario) * parseInt(cantidad)).toLocaleString()}</p>
            </div>
          )}

          {mensaje && (
            <div className={`p-4 rounded text-center font-semibold ${mensaje.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
              {mensaje}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading || !productoId}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-4 rounded font-bold text-xl transition"
          >
            {loading ? 'Procesando...' : '📥 REGISTRAR ENTRADA'}
          </button>
        </form>
      </div>
    </div>
  )
}
