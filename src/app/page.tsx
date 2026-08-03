"use client"
import { useState, useEffect, useMemo, type FormEvent } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function Home() {
  const [productos, setProductos] = useState<any[]>([])
  const [top5, setTop5] = useState<any[]>([])
  const [resumen, setResumen] = useState({ totalIngresos: 0, totalCostos: 0, totalGanancia: 0, margenGanancia: 0 })
  const [busqueda, setBusqueda] = useState('')
  const [form, setForm] = useState({ nombre: '', categoria: '', precio: '', stock: '' })
  const [editandoId, setEditandoId] = useState(null)

  useEffect(() => { 
    fetchProductos()
    fetchTop5()
  }, [])

  const fetchProductos = async () => {
    const res = await apiFetch('/api/productos', { cache: 'no-store' })
    setProductos(await res.json())
  }

  const fetchTop5 = async () => {
    const res = await apiFetch('/api/reportes', { cache: 'no-store' })
    const data = await res.json()
    setTop5(data.top5 || [])
    setResumen(data.resumen || { totalIngresos: 0, totalCostos: 0, totalGanancia: 0, margenGanancia: 0 })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (editandoId) {
      await apiFetch('/api/productos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editandoId, ...form })
      })
      setEditandoId(null)
    } else {
      await apiFetch('/api/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
    }
    setForm({ nombre: '', categoria: '', precio: '', stock: '' })
    fetchProductos()
  }

  const handleEdit = (producto: any) => {
    setEditandoId(producto.id)
    setForm({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: producto.precio.toString(),
      stock: producto.stock.toString()
    })
  }

  const handleCancel = () => {
    setEditandoId(null)
    setForm({ nombre: '', categoria: '', precio: '', stock: '' })
  }

  const handleDelete = async (id: any) => {
    if (confirm('¿Eliminar este producto?')) {
      await apiFetch(`/api/productos?id=${id}`, { method: 'DELETE' })
      fetchProductos()
      fetchTop5()
    }
  }

  const productosFiltrados = useMemo(() => 
    productos.filter(p => p.nombre.toLowerCase().includes(busqueda.toLowerCase()) || p.categoria.toLowerCase().includes(busqueda.toLowerCase())), 
  [productos, busqueda])

  const totalProductos = productos.length
  const valorInventario = productos.reduce((acc, p) => acc + (p.precio * p.stock), 0)
  const stockBajo = productos.filter(p => p.stock < 10).length

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl md:text-4xl font-bold">📦 Gestión de Almacén</h1>
        <div className="flex gap-3 flex-wrap justify-center">
          <Link href="/compras" className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-bold transition shadow-lg flex items-center gap-2">
             Compras
          </Link>
          <Link href="/ventas" className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-bold transition shadow-lg flex items-center gap-2">
            🛒 Ventas
          </Link>
          <Link href="/reportes" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-bold transition shadow-lg flex items-center gap-2">
            📊 Reportes
          </Link>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 p-4 rounded-lg border-l-4 border-blue-500 shadow-lg">
          <p className="text-gray-400 text-sm">Total Productos</p>
          <p className="text-3xl font-bold">{totalProductos}</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg border-l-4 border-green-500 shadow-lg">
          <p className="text-gray-400 text-sm">Valor Inventario</p>
          <p className="text-3xl font-bold">${valorInventario.toLocaleString()}</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg border-l-4 border-red-500 shadow-lg">
          <p className="text-gray-400 text-sm">Stock Bajo (&lt;10)</p>
          <p className="text-3xl font-bold">{stockBajo}</p>
        </div>
      </div>

      {/* NUEVO: Resumen de Ganancias */}
      {resumen.totalIngresos > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">💰 Resumen de Ganancias</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-green-500">
              <p className="text-gray-400 text-sm">Ingresos Totales</p>
              <p className="text-2xl font-bold text-green-400">${resumen.totalIngresos.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-red-500">
              <p className="text-gray-400 text-sm">Costos Totales</p>
              <p className="text-2xl font-bold text-red-400">${resumen.totalCostos.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-yellow-500">
              <p className="text-gray-400 text-sm">Ganancia Neta</p>
              <p className="text-2xl font-bold text-yellow-400">${resumen.totalGanancia.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-blue-500">
              <p className="text-gray-400 text-sm">Margen de Ganancia</p>
              <p className="text-2xl font-bold text-blue-400">{resumen.margenGanancia}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Ranking Top 5 */}
      {top5.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">🏆 Top 5 Productos Más Vendidos</h2>
          <div className="space-y-3">
            {top5.map((item) => {
              const maxCantidad = top5[0].cantidad
              const porcentaje = (item.cantidad / maxCantidad) * 100
              return (
                <div key={item.posicion} className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-gray-500 w-8">#{item.posicion}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">{item.nombre}</span>
                      <span className="text-gray-400 text-sm">{item.cantidad} unid. - ${item.total.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${porcentaje}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg mb-8 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">{editandoId ? '✏️ Editar Producto' : '➕ Agregar Producto'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input placeholder="Nombre" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} className="bg-gray-700 p-3 rounded text-white border border-gray-600" required />
          <input placeholder="Categoría" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} className="bg-gray-700 p-3 rounded text-white border border-gray-600" required />
          <input type="number" placeholder="Precio" value={form.precio} onChange={e => setForm({...form, precio: e.target.value})} className="bg-gray-700 p-3 rounded text-white border border-gray-600" required />
          <input type="number" placeholder="Stock" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="bg-gray-700 p-3 rounded text-white border border-gray-600" required />
        </div>
        <div className="flex gap-2 mt-4">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded font-semibold transition">
            {editandoId ? '💾 Actualizar' : '💾 Guardar'}
          </button>
          {editandoId && (
            <button type="button" onClick={handleCancel} className="bg-gray-600 hover:bg-gray-700 px-6 py-3 rounded font-semibold transition">
               Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
          <h2 className="text-xl font-semibold">📋 Inventario</h2>
          <input type="text" placeholder="🔍 Buscar..." value={busqueda} onChange={e => setBusqueda(e.target.value)} className="bg-gray-700 p-2 rounded text-white border border-gray-600 w-full md:w-64" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400">
                <th className="text-left p-3">Nombre</th><th className="text-left p-3">Categoría</th><th className="text-left p-3">Precio</th><th className="text-left p-3">Stock</th><th className="text-left p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosFiltrados.map((p) => (
                <tr key={p.id} className="border-b border-gray-700 hover:bg-gray-700">
                  <td className="p-3 font-medium">{p.nombre}</td>
                  <td className="p-3"><span className="bg-gray-600 px-2 py-1 rounded text-xs">{p.categoria}</span></td>
                  <td className="p-3">${p.precio}</td>
                  <td className={`p-3 ${p.stock < 10 ? 'text-red-400 font-bold' : ''}`}>{p.stock}</td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleEdit(p)} className="text-yellow-500 hover:text-yellow-400 text-xl" title="Editar">✏️</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-400 text-xl" title="Eliminar">🗑️</button>
                  </td>
                </tr>
              ))}
              {productosFiltrados.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-gray-500">Sin productos</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
