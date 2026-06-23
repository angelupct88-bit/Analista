import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { formatCurrency, formatDate, ESTADO_COLORS, ESTADO_LABELS } from '@/lib/utils'

export default async function FacturasPage({
  searchParams,
}: {
  searchParams: { estado?: string }
}) {
  const where: Record<string, unknown> = {}
  if (searchParams.estado) where.estado = searchParams.estado

  const [facturas, resumen] = await Promise.all([
    prisma.factura.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { cliente: true, pedido: true },
    }),
    prisma.factura.groupBy({
      by: ['estado'],
      _sum: { total: true },
      _count: true,
    }),
  ])

  const estadoTotals = Object.fromEntries(
    resumen.map((r) => [r.estado, { sum: r._sum.total ?? 0, count: r._count }])
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facturas</h1>
          <p className="text-sm text-gray-500">{facturas.length} factura{facturas.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/facturas/nueva" className="btn-primary">
          <Plus className="h-4 w-4" /> Nueva factura
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { key: 'borrador',  label: 'Borrador',  color: 'border-gray-200' },
          { key: 'emitida',   label: 'Emitida',   color: 'border-purple-200' },
          { key: 'pagada',    label: 'Cobrada',   color: 'border-green-200' },
          { key: 'vencida',   label: 'Vencida',   color: 'border-red-200' },
        ].map(({ key, label, color }) => (
          <Link key={key} href={`/facturas?estado=${key}`}
            className={`card p-4 border-2 hover:shadow-md transition-shadow ${searchParams.estado === key ? 'border-blue-400' : color}`}>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {formatCurrency(estadoTotals[key]?.sum ?? 0)}
            </p>
            <p className="text-xs text-gray-400">{estadoTotals[key]?.count ?? 0} facturas</p>
          </Link>
        ))}
      </div>

      <div className="flex gap-3">
        <select
          name="estado"
          defaultValue={searchParams.estado ?? ''}
          className="input w-auto"
          onChange="window.location.href='/facturas?estado='+this.value"
        >
          <option value="">Todos los estados</option>
          <option value="borrador">Borrador</option>
          <option value="emitida">Emitida</option>
          <option value="pagada">Pagada</option>
          <option value="vencida">Vencida</option>
        </select>
        {searchParams.estado && <Link href="/facturas" className="btn-secondary">Limpiar</Link>}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-th">Número</th>
              <th className="table-th">Cliente</th>
              <th className="table-th">Pedido</th>
              <th className="table-th">Emisión</th>
              <th className="table-th">Vencimiento</th>
              <th className="table-th text-right">Subtotal</th>
              <th className="table-th text-right">IVA</th>
              <th className="table-th text-right">Total</th>
              <th className="table-th">Estado</th>
            </tr>
          </thead>
          <tbody>
            {facturas.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 text-center text-sm text-gray-400">
                  No hay facturas.{' '}
                  <Link href="/facturas/nueva" className="text-blue-600 hover:underline">Crear la primera</Link>
                </td>
              </tr>
            )}
            {facturas.map((f) => (
              <tr key={f.id} className="table-row">
                <td className="table-td">
                  <Link href={`/facturas/${f.id}`} className="font-medium hover:text-blue-600">{f.numero}</Link>
                </td>
                <td className="table-td">
                  <Link href={`/clientes/${f.clienteId}`} className="hover:text-blue-600">
                    {f.cliente.empresa ?? f.cliente.nombre}
                  </Link>
                </td>
                <td className="table-td text-gray-500">
                  {f.pedido
                    ? <Link href={`/pedidos/${f.pedidoId}`} className="hover:text-blue-600">{f.pedido.numero}</Link>
                    : '-'}
                </td>
                <td className="table-td text-gray-500">{formatDate(f.fechaEmision)}</td>
                <td className="table-td text-gray-500">{formatDate(f.fechaVencimiento)}</td>
                <td className="table-td text-right">{formatCurrency(f.subtotal)}</td>
                <td className="table-td text-right">{formatCurrency(f.impuestos)}</td>
                <td className="table-td text-right font-semibold">{formatCurrency(f.total)}</td>
                <td className="table-td">
                  <span className={`badge ${ESTADO_COLORS[f.estado]}`}>{ESTADO_LABELS[f.estado]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
