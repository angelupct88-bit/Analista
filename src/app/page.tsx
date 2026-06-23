import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import { Users, FileText, ShoppingCart, Receipt, TrendingUp, AlertCircle } from 'lucide-react'

async function getDashboardData() {
  const [
    totalClientes,
    totalContratos,
    pedidosPendientes,
    pedidosCompletados,
    facturasPendientes,
    facturasPagadas,
    ultimosPedidos,
    facturasVencidas,
  ] = await Promise.all([
    prisma.cliente.count({ where: { estado: 'activo' } }),
    prisma.contrato.count({ where: { estado: 'activo' } }),
    prisma.pedido.count({ where: { estado: 'pendiente' } }),
    prisma.pedido.count({ where: { estado: 'completado' } }),
    prisma.factura.aggregate({
      where: { estado: { in: ['borrador', 'emitida'] } },
      _sum: { total: true },
      _count: true,
    }),
    prisma.factura.aggregate({
      where: { estado: 'pagada' },
      _sum: { total: true },
    }),
    prisma.pedido.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { cliente: true, contrato: true },
    }),
    prisma.factura.count({ where: { estado: 'vencida' } }),
  ])

  return {
    totalClientes,
    totalContratos,
    pedidosPendientes,
    pedidosCompletados,
    facturasPendientes,
    facturasPagadas,
    ultimosPedidos,
    facturasVencidas,
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  const stats = [
    {
      label: 'Clientes activos',
      value: data.totalClientes,
      icon: Users,
      color: 'bg-blue-500',
      href: '/clientes',
    },
    {
      label: 'Contratos activos',
      value: data.totalContratos,
      icon: FileText,
      color: 'bg-purple-500',
      href: '/contratos',
    },
    {
      label: 'Pedidos pendientes',
      value: data.pedidosPendientes,
      icon: ShoppingCart,
      color: 'bg-yellow-500',
      href: '/pedidos?estado=pendiente',
    },
    {
      label: 'Facturado cobrado',
      value: formatCurrency(data.facturasPagadas._sum.total ?? 0),
      icon: Receipt,
      color: 'bg-green-500',
      href: '/facturas?estado=pagada',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen general de tu actividad</p>
      </div>

      {data.facturasVencidas > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="text-sm text-red-700">
            Tienes <strong>{data.facturasVencidas}</strong> factura{data.facturasVencidas > 1 ? 's' : ''} vencida{data.facturasVencidas > 1 ? 's' : ''} sin cobrar.{' '}
            <Link href="/facturas?estado=vencida" className="underline font-medium">
              Ver facturas
            </Link>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{s.label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.color}`}>
                <s.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="font-semibold text-gray-900">Últimos pedidos</h2>
            <Link href="/pedidos" className="text-xs text-blue-600 hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {data.ultimosPedidos.length === 0 && (
              <p className="px-6 py-8 text-center text-sm text-gray-400">Sin pedidos aún</p>
            )}
            {data.ultimosPedidos.map((p) => (
              <Link key={p.id} href={`/pedidos/${p.id}`} className="flex items-center justify-between px-6 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.numero}</p>
                  <p className="text-xs text-gray-500">{p.cliente.empresa ?? p.cliente.nombre}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(p.total)}</p>
                  <span className={`badge ${
                    p.estado === 'completado' ? 'bg-green-100 text-green-800' :
                    p.estado === 'pendiente'  ? 'bg-yellow-100 text-yellow-800' :
                    p.estado === 'en_proceso' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {p.estado.replace('_', ' ')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="font-semibold text-gray-900">Resumen de facturación</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-xs text-green-700">Total cobrado</p>
                  <p className="text-lg font-bold text-green-800">
                    {formatCurrency(data.facturasPagadas._sum.total ?? 0)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-yellow-50 p-4">
              <div className="flex items-center gap-3">
                <Receipt className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-xs text-yellow-700">Pendiente de cobro ({data.facturasPendientes._count})</p>
                  <p className="text-lg font-bold text-yellow-800">
                    {formatCurrency(data.facturasPendientes._sum.total ?? 0)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Link href="/facturas/nueva" className="btn-primary text-xs">
                Nueva factura
              </Link>
              <Link href="/pedidos/nuevo" className="btn-secondary text-xs">
                Nuevo pedido
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
