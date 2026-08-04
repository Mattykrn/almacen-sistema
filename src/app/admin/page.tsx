"use client"
import { useState, useEffect, useCallback, type FormEvent } from 'react'

type Licencia = {
  id: string
  clave: string
  hardwareId: string | null
  expiraEn: string
  activa: boolean
  clienteId: string | null
  createdAt: string
}

type Estadisticas = {
  total: number
  activas: number
  vencidas: number
  vinculadas: number
  porCliente: { clienteId: string | null; cantidad: number }[]
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default function AdminDashboard() {
  const [licencias, setLicencias] = useState<Licencia[]>([])
  const [stats, setStats] = useState<Estadisticas | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ clave: '', dias: '365', clienteId: '', activa: true })
  const [working, setWorking] = useState(false)

  const fetchData = useCallback(async () => {
    const [licRes, statsRes] = await Promise.all([
      fetch('/admin/api/licencias', { cache: 'no-store' }),
      fetch('/admin/api/estadisticas', { cache: 'no-store' })
    ])
    if (licRes.ok) setLicencias(await licRes.json())
    if (statsRes.ok) setStats(await statsRes.json())
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchData().catch(() => setError('Error al cargar datos'))
  }, [fetchData])

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setWorking(true)
    setError('')
    try {
      const res = await fetch('/admin/api/licencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave: form.clave,
          expiraEn: form.dias ? Number(form.dias) : undefined,
          activa: form.activa,
          clienteId: form.clienteId || null
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error al crear licencia')
      setForm({ clave: '', dias: '365', clienteId: '', activa: true })
      await fetchData()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al crear licencia')
    } finally {
      setWorking(false)
    }
  }

  const toggleActiva = async (lic: Licencia) => {
    const res = await fetch('/admin/api/licencias', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: lic.id, activa: !lic.activa })
    })
    if (res.ok) fetchData()
  }

  const resetHardware = async (lic: Licencia) => {
    if (!confirm(`¿Desvincular la licencia ${lic.clave} de su dispositivo?`)) return
    const res = await fetch('/admin/api/licencias', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: lic.id, resetHardware: true })
    })
    if (res.ok) fetchData()
  }

  const deleteLicencia = async (lic: Licencia) => {
    if (!confirm(`¿Eliminar la licencia ${lic.clave}? Esta acción no se puede deshacer.`)) return
    const res = await fetch(`/admin/api/licencias?id=${lic.id}`, { method: 'DELETE' })
    if (res.ok) fetchData()
  }

  const isVencida = (lic: Licencia) => new Date(lic.expiraEn) < new Date()

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-blue-500">
            <p className="text-gray-400 text-sm">Total Licencias</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-green-500">
            <p className="text-gray-400 text-sm">Activas</p>
            <p className="text-3xl font-bold text-green-400">{stats.activas}</p>
          </div>
          <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-red-500">
            <p className="text-gray-400 text-sm">Inactivas / Vencidas</p>
            <p className="text-3xl font-bold text-red-400">{stats.vencidas}</p>
          </div>
          <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-yellow-500">
            <p className="text-gray-400 text-sm">Vinculadas</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.vinculadas}</p>
          </div>
        </div>
      )}

      {stats && stats.porCliente.length > 0 && (
        <div className="bg-gray-900 p-6 rounded-lg">
          <h2 className="text-lg font-semibold mb-4">Licencias por cliente</h2>
          <div className="flex flex-wrap gap-3">
            {stats.porCliente.map((row) => (
              <span key={row.clienteId ?? 'legacy'} className="bg-gray-800 px-3 py-1.5 rounded-full text-sm border border-gray-700">
                <span className="font-mono text-blue-400">{row.clienteId ?? 'SIN CLIENTE'}</span> · {row.cantidad}
              </span>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-900/50 text-red-300 p-3 rounded text-sm border border-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="bg-gray-900 p-6 rounded-lg">
        <h2 className="text-lg font-semibold mb-4">➕ Nueva licencia</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            placeholder="Clave (vacío = autogenerar)"
            value={form.clave}
            onChange={(e) => setForm({ ...form, clave: e.target.value })}
            className="bg-gray-800 p-3 rounded border border-gray-700 focus:border-blue-500 outline-none"
          />
          <input
            type="number"
            min="1"
            placeholder="Días de validez"
            value={form.dias}
            onChange={(e) => setForm({ ...form, dias: e.target.value })}
            className="bg-gray-800 p-3 rounded border border-gray-700 focus:border-blue-500 outline-none"
          />
          <input
            placeholder="Cliente (opcional)"
            value={form.clienteId}
            onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
            className="bg-gray-800 p-3 rounded border border-gray-700 focus:border-blue-500 outline-none"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.activa}
              onChange={(e) => setForm({ ...form, activa: e.target.checked })}
              className="h-4 w-4"
            />
            Activa
          </label>
        </div>
        <button
          type="submit"
          disabled={working}
          className="mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 px-6 py-2.5 rounded font-semibold transition"
        >
          {working ? 'Creando...' : 'Crear licencia'}
        </button>
      </form>

      <div className="bg-gray-900 p-6 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">📋 Licencias</h2>
          <button onClick={fetchData} className="text-sm text-blue-400 hover:text-blue-300">
            Refrescar
          </button>
        </div>
        {loading ? (
          <p className="text-gray-400">Cargando...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400 text-left">
                  <th className="p-3">Clave</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Dispositivo</th>
                  <th className="p-3">Expira</th>
                  <th className="p-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {licencias.map((lic) => {
                  const vencida = isVencida(lic)
                  return (
                    <tr key={lic.id} className="border-b border-gray-800 hover:bg-gray-800">
                      <td className="p-3 font-mono font-semibold">{lic.clave}</td>
                      <td className="p-3">{lic.clienteId ?? <span className="text-gray-500">—</span>}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          lic.activa && !vencida
                            ? 'bg-green-900 text-green-300'
                            : 'bg-red-900 text-red-300'
                        }`}>
                          {lic.activa && !vencida ? 'ACTIVA' : vencida ? 'VENCIDA' : 'INACTIVA'}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-xs text-gray-400">
                        {lic.hardwareId ?? <span className="text-gray-600">Sin vincular</span>}
                      </td>
                      <td className="p-3">{fmtDate(lic.expiraEn)}</td>
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => toggleActiva(lic)}
                          className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded"
                          title={lic.activa ? 'Desactivar' : 'Activar'}
                        >
                          {lic.activa ? '⏸' : '▶'}
                        </button>
                        {lic.hardwareId && (
                          <button
                            onClick={() => resetHardware(lic)}
                            className="text-xs bg-yellow-800 hover:bg-yellow-700 px-2 py-1 rounded"
                            title="Desvincular dispositivo"
                          >
                            ↺
                          </button>
                        )}
                        <button
                          onClick={() => deleteLicencia(lic)}
                          className="text-xs bg-red-800 hover:bg-red-700 px-2 py-1 rounded"
                          title="Eliminar"
                        >
                          🗑
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {licencias.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      Sin licencias. Creá una para comenzar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
