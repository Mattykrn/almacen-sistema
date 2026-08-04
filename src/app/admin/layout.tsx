import type { Metadata } from 'next'
import Link from 'next/link'
import LogoutButton from './LogoutButton'

export const metadata: Metadata = {
  title: 'Panel Admin | Gestión de Almacén',
  robots: { index: false, follow: false }
}

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔐</span>
            <div>
              <h1 className="font-bold leading-tight">Panel de Administración</h1>
              <p className="text-xs text-gray-400 leading-tight">Gestión de licencias y clientes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-gray-400 hover:text-white transition">Ver sistema →</Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
