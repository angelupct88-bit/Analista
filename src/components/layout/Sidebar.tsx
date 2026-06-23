'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  FileText,
  ShoppingCart,
  Receipt,
  Building2,
} from 'lucide-react'

const nav = [
  { href: '/',            label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/clientes',    label: 'Clientes',   icon: Users },
  { href: '/contratos',   label: 'Contratos',  icon: FileText },
  { href: '/pedidos',     label: 'Pedidos',    icon: ShoppingCart },
  { href: '/facturas',    label: 'Facturas',   icon: Receipt },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">Accentia</p>
          <p className="text-xs text-gray-500">Gestión de pedidos</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-100 px-6 py-4">
        <p className="text-xs text-gray-400">v1.0.0</p>
      </div>
    </aside>
  )
}
