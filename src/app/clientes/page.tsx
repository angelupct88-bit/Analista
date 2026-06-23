import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { ESTADO_COLORS, ESTADO_LABELS } from '@/lib/utils'

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: { q?: string; estado?: string }
}) {
  const where: Record<string, unknown> = {}
  if (searchParams.estado) where.estado = searchParams.estado
  if (searchParams.q) {
    where.OR = [
      { nombre:  { contains: searchParams.q, mode: 'insensitive' } },
      { empresa: { contains: searchParams.q, mode: 'insensitive' } },
      { email:   { contains: searchParams.q, mode: 'insensitive' } },
    ]
  }

  const clientes = await prisma.cliente.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { contratos: true, pedidos: true, facturas: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-500">{clientes.length} cliente{clientes.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/clientes/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" /> Nuevo cliente
        </Link>
      </div>

      <form method="GET" className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            name="q"
            defaultValue={searchParams.q}
            placeholder="Buscar cliente..."
            className="input pl-9"
          />
        </div>
        <select name="estado" defaultValue={searchParams.estado ?? ''} className="input w-auto">
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
        </select>
        <button type="submit" className="btn-secondary">Filtrar</button>
        {(searchParams.q || searchParams.estado) && (
          <Link href="/clientes" className="btn-secondary">Limpiar</Link>
        )}
      </form>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-th">Cliente</th>
              <th className="table-th">Email</th>
              <th className="table-th">Ciudad</th>
              <th className="table-th text-center">Contratos</th>
              <th className="table-th text-center">Pedidos</th>
              <th className="table-th">Estado</th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-gray-400">
                  No hay clientes.{' '}
                  <Link href="/clientes/nuevo" className="text-blue-600 hover:underline">Crear el primero</Link>
                </td>
              </tr>
            )}
            {clientes.map((c) => (
              <tr key={c.id} className="table-row">
                <td className="table-td">
                  <Link href={`/clientes/${c.id}`} className="hover:text-blue-600">
                    <p className="font-medium">{c.nombre}</p>
                    {c.empresa && <p className="text-xs text-gray-500">{c.empresa}</p>}
                  </Link>
                </td>
                <td className="table-td text-gray-500">{c.email ?? '-'}</td>
                <td className="table-td text-gray-500">{c.ciudad ?? '-'}</td>
                <td className="table-td text-center">{c._count.contratos}</td>
                <td className="table-td text-center">{c._count.pedidos}</td>
                <td className="table-td">
                  <span className={`badge ${ESTADO_COLORS[c.estado]}`}>
                    {ESTADO_LABELS[c.estado]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
