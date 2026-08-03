"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'

export default function Ventas() {
  const [productos, setProductos] = useState<any[]>([])
  const [ventasRecientes, setVentasRecientes] = useState<any[]>([])
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [carrito, setCarrito] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [ticketData, setTicketData] = useState<any>(null)
  
  const [metodoPago, setMetodoPago] = useState('EFECTIVO')
  const [montoEfectivo, setMontoEfectivo] = useState(0)
  const [montoTransferencia, setMontoTransferencia] = useState(0)

  const cargarDatos = async () => {
    const resProd = await apiFetch('/api/productos', { cache: 'no-store' })
    setProductos(await resProd.json())
    
    const resVentas = await apiFetch('/api/cierre', { cache: 'no-store' })
    const dataCierre = await resVentas.json()
    setVentasRecientes(dataCierre.ventas.slice(0, 5))
  }

  useEffect(() => { cargarDatos() }, [])

  const productoSeleccionado = productos.find(p => p.id === productoId)

  const agregarAlCarrito = () => {
    const cant = parseInt(cantidad) || 1
    if (!productoId || cant < 1) return
    
    const existe = carrito.find(item => item.productoId === productoId)
    if (existe) {
      setCarrito(carrito.map(item => 
        item.productoId === productoId 
          ? { ...item, cantidad: item.cantidad + cant }
          : item
      ))
    } else {
      setCarrito([...carrito, {
        productoId,
        nombre: productoSeleccionado.nombre,
        precio: productoSeleccionado.precio,
        cantidad: cant
      }])
    }
    setProductoId('')
    setCantidad('1')
  }

  const eliminarDelCarrito = (id: any) => {
    setCarrito(carrito.filter(item => item.productoId !== id))
  }

  const totalCarrito = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0)

  const procesarVenta = async () => {
    if (carrito.length === 0) return
    
    if (metodoPago === 'MIXTO') {
      if (montoEfectivo + montoTransferencia !== totalCarrito) {
        setMensaje(' La suma de efectivo y transferencia debe ser igual al total')
        return
      }
    }

    setLoading(true)
    setMensaje('')

    const res = await apiFetch('/api/ventas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        items: carrito,
        metodoPago,
        montoEfectivo: metodoPago === 'MIXTO' ? montoEfectivo : (metodoPago === 'EFECTIVO' ? totalCarrito : 0),
        montoTransferencia: metodoPago === 'MIXTO' ? montoTransferencia : (metodoPago === 'TRANSFERENCIA' ? totalCarrito : 0)
      })
    })

    const data = await res.json()
    
    if (res.ok) {
      // Guardar datos del ticket para mostrar el modal
      setTicketData({
        items: carrito,
        total: data.totalGeneral,
        metodoPago,
        montoEfectivo: metodoPago === 'MIXTO' ? montoEfectivo : (metodoPago === 'EFECTIVO' ? totalCarrito : 0),
        montoTransferencia: metodoPago === 'MIXTO' ? montoTransferencia : (metodoPago === 'TRANSFERENCIA' ? totalCarrito : 0),
        fecha: new Date().toLocaleString('es-AR')
      })
      
      setCarrito([])
      setMetodoPago('EFECTIVO')
      setMontoEfectivo(0)
      setMontoTransferencia(0)
      await cargarDatos()
    } else {
      setMensaje(` Error: ${data.error}`)
    }
    setLoading(false)
  }

  const cerrarTicket = () => {
    setTicketData(null)
  }

  const imprimirTicket = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      {/* CSS para impresión */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .ticket-print, .ticket-print * {
            visibility: visible;
          }
          .ticket-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="flex justify-between items-center mb-8 no-print">
        <h1 className="text-3xl md:text-4xl font-bold">🛒 Panel de Ventas</h1>
        <div className="flex gap-2">
          <Link href="/cierre" className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded transition">📊 Cierre de Caja</Link>
          <Link href="/" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition">← Inventario</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto no-print">
        
        {/* IZQUIERDA: Agregar productos */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">➕ Agregar Productos</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-400 mb-2">Seleccionar Producto</label>
              <select 
                value={productoId} 
                onChange={e => setProductoId(e.target.value)}
                className="w-full bg-gray-700 p-3 rounded text-white border border-gray-600 focus:border-blue-500 outline-none"
              >
                <option value="">-- Elegí un producto --</option>
                {productos.filter(p => p.stock > 0).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} (Stock: {p.stock} | ${p.precio})
                  </option>
                ))}
              </select>
            </div>

            {productoSeleccionado && (
              <div className="bg-gray-700 p-3 rounded border border-gray-600">
                <p className="text-sm text-gray-300">Precio: <span className="text-white font-bold">${productoSeleccionado.precio}</span></p>
                <p className="text-sm text-gray-300">Stock: <span className={`font-bold ${productoSeleccionado.stock < 10 ? 'text-red-400' : 'text-green-400'}`}>{productoSeleccionado.stock}</span></p>
              </div>
            )}

            <div>
              <label className="block text-gray-400 mb-2">Cantidad</label>
              <input 
                type="number" 
                min="1" 
                max={productoSeleccionado?.stock || 1}
                value={cantidad} 
                onChange={e => setCantidad(e.target.value)}
                className="w-full bg-gray-700 p-3 rounded text-white border border-gray-600 focus:border-blue-500 outline-none"
              />
            </div>

            <button onClick={agregarAlCarrito} disabled={!productoId} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-3 rounded font-semibold transition">
              ➕ Agregar al Carrito
            </button>
          </div>
        </div>

        {/* DERECHA: Carrito y Últimas Ventas */}
        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">🛍️ Carrito de Venta</h2>
            
            {carrito.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p className="text-lg">El carrito está vacío</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                  {carrito.map((item) => (
                    <div key={item.productoId} className="bg-gray-700 p-4 rounded border border-gray-600 flex justify-between items-center">
                      <div className="flex-1">
                        <p className="font-semibold">{item.nombre}</p>
                        <p className="text-sm text-gray-400">${item.precio} x {item.cantidad} = <span className="text-white font-bold">${(item.precio * item.cantidad).toLocaleString()}</span></p>
                      </div>
                      <button onClick={() => eliminarDelCarrito(item.productoId)} className="text-red-500 hover:text-red-400 ml-4 text-xl">️</button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-700 pt-4 mb-4">
                  <div className="flex justify-between items-center text-2xl font-bold">
                    <span>Total:</span>
                    <span className="text-green-400">${totalCarrito.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-gray-400 mb-2">Método de Pago</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button onClick={() => setMetodoPago('EFECTIVO')} className={`p-3 rounded font-semibold transition ${metodoPago === 'EFECTIVO' ? 'bg-green-600' : 'bg-gray-700 hover:bg-gray-600'}`}>💵 Efectivo</button>
                    <button onClick={() => setMetodoPago('TRANSFERENCIA')} className={`p-3 rounded font-semibold transition ${metodoPago === 'TRANSFERENCIA' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}>📱 Transferencia</button>
                    <button onClick={() => setMetodoPago('MIXTO')} className={`p-3 rounded font-semibold transition ${metodoPago === 'MIXTO' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>🔀 Mixto</button>
                  </div>
                </div>

                {metodoPago === 'MIXTO' && (
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">💵 Efectivo</label>
                      <input type="number" value={montoEfectivo} onChange={e => setMontoEfectivo(parseFloat(e.target.value) || 0)} className="w-full bg-gray-700 p-2 rounded text-white border border-gray-600" />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">📱 Transferencia</label>
                      <input type="number" value={montoTransferencia} onChange={e => setMontoTransferencia(parseFloat(e.target.value) || 0)} className="w-full bg-gray-700 p-2 rounded text-white border border-gray-600" />
                    </div>
                  </div>
                )}

                {mensaje && (
                  <div className={`p-4 rounded text-center font-semibold mb-4 ${mensaje.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                    {mensaje}
                  </div>
                )}

                <button onClick={procesarVenta} disabled={loading || carrito.length === 0} className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-4 rounded font-bold text-xl transition">
                  {loading ? 'Procesando...' : '💰 CONFIRMAR VENTA'}
                </button>
              </>
            )}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-4">📜 Últimas Ventas del Día</h2>
            {ventasRecientes.length === 0 ? (
              <p className="text-gray-500 text-sm">Aún no hay ventas hoy</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {ventasRecientes.map((v) => (
                  <div key={v.id} className="bg-gray-700 p-3 rounded flex justify-between items-center text-sm">
                    <div>
                      <span className="font-semibold text-white">{v.producto.nombre}</span>
                      <span className="text-gray-400 ml-2">x{v.cantidad}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">${v.total}</p>
                      <p className="text-gray-500 text-xs">{v.metodoPago} - {new Date(v.fecha).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DE TICKET */}
      {ticketData && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 no-print">
          <div className="bg-white text-black max-w-sm w-full rounded-lg shadow-2xl">
            <div className="ticket-print p-6 font-mono text-sm">
              {/* Encabezado del ticket */}
              <div className="text-center border-b-2 border-dashed border-gray-400 pb-4 mb-4">
                <h3 className="text-xl font-bold">📦 MI ALMACÉN</h3>
                <p className="text-xs text-gray-600 mt-1">Ticket de Venta</p>
                <p className="text-xs text-gray-600">{ticketData.fecha}</p>
              </div>

              {/* Lista de productos */}
              <div className="space-y-2 mb-4">
                {ticketData.items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between text-xs">
                    <div className="flex-1">
                      <p className="font-semibold">{item.nombre}</p>
                      <p className="text-gray-600">${item.precio} x {item.cantidad}</p>
                    </div>
                    <p className="font-bold">${(item.precio * item.cantidad).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t-2 border-dashed border-gray-400 pt-4 mb-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>TOTAL:</span>
                  <span>${ticketData.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Método de pago */}
              <div className="text-xs space-y-1 mb-4">
                <p className="font-semibold">Método de pago: {ticketData.metodoPago}</p>
                {ticketData.metodoPago === 'MIXTO' && (
                  <>
                    <p>Efectivo: ${ticketData.montoEfectivo.toLocaleString()}</p>
                    <p>Transferencia: ${ticketData.montoTransferencia.toLocaleString()}</p>
                  </>
                )}
              </div>

              {/* Pie del ticket */}
              <div className="text-center border-t-2 border-dashed border-gray-400 pt-4">
                <p className="text-xs text-gray-600">¡Gracias por su compra!</p>
                <p className="text-xs text-gray-600 mt-1">Vuelva pronto</p>
              </div>
            </div>

            {/* Botones (no se imprimen) */}
            <div className="flex gap-2 p-4 border-t bg-gray-50 no-print">
              <button 
                onClick={imprimirTicket}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition"
              >
                🖨️ Imprimir
              </button>
              <button 
                onClick={cerrarTicket}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-semibold transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
