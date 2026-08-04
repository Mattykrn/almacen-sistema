"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    await fetch('/admin/api/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="text-sm bg-red-700 hover:bg-red-600 disabled:bg-gray-700 px-3 py-1.5 rounded font-semibold transition"
    >
      {loading ? 'Saliendo...' : 'Cerrar sesión'}
    </button>
  )
}
