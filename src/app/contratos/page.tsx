import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { formatCurrency, formatDate, ESTADO_COLORS, ESTADO_LABELS } from '@/lib/utils'

export default async function ContratosPage({
  searchParams,
}: {
  searchParams: { estado?: string; clienteId?: string }
}) {
  const where: Record<string, unknown> = {}
  if (searchParams.estado) where.estado = searchParams.estado
  if (searchParams.clienteId) where.clienteId = searchParams.clienteId

  const contratos = await prisma.contrato.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      cliente: true,
      _count: { select: { pedidos: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contratos</h1>
          <p className="text-sm text-gray-500">{contratos.length} contrato{contratos.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/contratos/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" /> Nuevo contrato
        </Link>
      </div>

      <form method="GET" className="flex gap-3">
        <select name="estado" defaultValue={searchParams.estado ?? ''} className="input w-auto">
          <option value="">Todos los estados</option>
          <option value="borrador">Borrador</option>
          <option value="activo">Activo</option>
          <option value="finalizado">Finalizado</option>
          <option value="cancelado">Cancelado</option>
        </select>
        <button type="submit" className="btn-secondary">Filtrar</button>
        {searchParams.estado && <Link href="/contratos" className="btn-secondary">Limpiar</Link>}
      </form>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-th">Número</th>
              <th className="table-th">Cliente</th>
              <th className="table-th">Descripción</th>
              <th className="table-th">Inicio</th>
              <th className="table-th">Fin</th>
              <th className="table-th text-right">Valor total</th>
              <th className="table-th text-center">Pedidos</th>
              <th className="table-th">Estado</th>
            </tr>
          </thead>
          <tbody>
            {contratos.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-gray-400">
                  No hay contratos.{' '}
                  <Link href="/contratos/nuevo" className="text-blue-600 hover:underline">Crear el primero</Link>
                </td>
              </tr>
            )}
            {contratos.map((c) => (
              <tr key={c.id} className="table-row">
                <td className="table-td">
                  <Link href={`/contratos/${c.id}`} className="font-medium hover:text-blue-600">{c.numero}</Link>
                </td>
                <td className="table-td">
                  <Link href={`/clientes/${c.clienteId}`} className="hover:text-blue-600">
                    {c.cliente.empresa ?? c.cliente.nombre}
                  </Link>
                </td>
                <td className="table-td text-gray-500 max-w-xs truncate">{c.descripcion}</td>
                <td className="table-td text-gray-500">{formatDate(c.fechaInicio)}</td>
                <td className="table-td text-gray-500">{formatDate(c.fechaFin)}</td>
                <td className="table-td text-right font-medium">{formatCurrency(c.valorTotal)}</td>
                <td className="table-td text-center">{c._count.pedidos}</td>
                <td className="table-td">
                  <span className={`badge ${ESTADO_COLORS[c.estado]}`}>{ESTADO_LABELS[c.estado]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
