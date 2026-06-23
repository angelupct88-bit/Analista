import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { formatCurrency, formatDate, ESTADO_COLORS, ESTADO_LABELS } from '@/lib/utils'

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: { estado?: string; clienteId?: string; contratoId?: string }
}) {
  const where: Record<string, unknown> = {}
  if (searchParams.estado)     where.estado = searchParams.estado
  if (searchParams.clienteId)  where.clienteId = searchParams.clienteId
  if (searchParams.contratoId) where.contratoId = searchParams.contratoId

  const pedidos = await prisma.pedido.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      cliente:  true,
      contrato: true,
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-sm text-gray-500">{pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/pedidos/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" /> Nuevo pedido
        </Link>
      </div>

      <form method="GET" className="flex gap-3">
        <select name="estado" defaultValue={searchParams.estado ?? ''} className="input w-auto">
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="en_proceso">En proceso</option>
          <option value="completado">Completado</option>
          <option value="cancelado">Cancelado</option>
        </select>
        <button type="submit" className="btn-secondary">Filtrar</button>
        {searchParams.estado && <Link href="/pedidos" className="btn-secondary">Limpiar</Link>}
      </form>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-th">Número</th>
              <th className="table-th">Cliente</th>
              <th className="table-th">Contrato</th>
              <th className="table-th">Descripción</th>
              <th className="table-th">Fecha pedido</th>
              <th className="table-th">Entrega est.</th>
              <th className="table-th text-right">Total</th>
              <th className="table-th">Estado</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-gray-400">
                  No hay pedidos.{' '}
                  <Link href="/pedidos/nuevo" className="text-blue-600 hover:underline">Crear el primero</Link>
                </td>
              </tr>
            )}
            {pedidos.map((p) => (
              <tr key={p.id} className="table-row">
                <td className="table-td">
                  <Link href={`/pedidos/${p.id}`} className="font-medium hover:text-blue-600">{p.numero}</Link>
                </td>
                <td className="table-td">
                  <Link href={`/clientes/${p.clienteId}`} className="hover:text-blue-600">
                    {p.cliente.empresa ?? p.cliente.nombre}
                  </Link>
                </td>
                <td className="table-td text-gray-500">
                  {p.contrato
                    ? <Link href={`/contratos/${p.contratoId}`} className="hover:text-blue-600">{p.contrato.numero}</Link>
                    : '-'}
                </td>
                <td className="table-td text-gray-500 max-w-xs truncate">{p.descripcion}</td>
                <td className="table-td text-gray-500">{formatDate(p.fechaPedido)}</td>
                <td className="table-td text-gray-500">{formatDate(p.fechaEntregaEstimada)}</td>
                <td className="table-td text-right font-medium">{formatCurrency(p.total)}</td>
                <td className="table-td">
                  <span className={`badge ${ESTADO_COLORS[p.estado]}`}>{ESTADO_LABELS[p.estado]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
