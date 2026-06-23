import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Receipt } from 'lucide-react'
import {
  formatCurrency, formatDate, formatDateInput,
  ESTADO_COLORS, ESTADO_LABELS, ESTADO_PEDIDO,
} from '@/lib/utils'
import { actualizarPedido, eliminarPedido } from '../actions'

export default async function PedidoDetailPage({ params }: { params: { id: string } }) {
  const pedido = await prisma.pedido.findUnique({
    where: { id: params.id },
    include: {
      cliente:  true,
      contrato: true,
      facturas: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!pedido) notFound()

  const clientes  = await prisma.cliente.findMany({ orderBy: { nombre: 'asc' } })
  const contratos = await prisma.contrato.findMany({ orderBy: { numero: 'asc' }, include: { cliente: true } })

  const updateAction = actualizarPedido.bind(null, pedido.id)
  const deleteAction = eliminarPedido.bind(null, pedido.id)

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/pedidos" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{pedido.numero}</h1>
            <Link href={`/clientes/${pedido.clienteId}`} className="text-sm text-blue-600 hover:underline">
              {pedido.cliente.empresa ?? pedido.cliente.nombre}
            </Link>
            {pedido.contrato && (
              <span className="text-sm text-gray-400"> · <Link href={`/contratos/${pedido.contratoId}`} className="hover:text-blue-600">{pedido.contrato.numero}</Link></span>
            )}
          </div>
        </div>
        <span className={`badge ${ESTADO_COLORS[pedido.estado]}`}>{ESTADO_LABELS[pedido.estado]}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Editar pedido</h2>
          <form action={updateAction} className="space-y-4">
            <div>
              <label className="label">Cliente *</label>
              <select name="clienteId" required defaultValue={pedido.clienteId} className="input">
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Contrato</label>
              <select name="contratoId" defaultValue={pedido.contratoId ?? ''} className="input">
                <option value="">Sin contrato</option>
                {contratos.map((c) => (
                  <option key={c.id} value={c.id}>{c.numero} – {c.cliente.empresa ?? c.cliente.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Descripción *</label>
              <textarea name="descripcion" required defaultValue={pedido.descripcion} className="input" rows={2} />
            </div>
            <div>
              <label className="label">Cantidad *</label>
              <input name="cantidad" type="number" step="0.01" required defaultValue={Number(pedido.cantidad)} className="input" />
            </div>
            <div>
              <label className="label">Precio unitario (€) *</label>
              <input name="precioUnitario" type="number" step="0.01" required defaultValue={Number(pedido.precioUnitario)} className="input" />
            </div>
            <div>
              <label className="label">Estado</label>
              <select name="estado" defaultValue={pedido.estado} className="input">
                {ESTADO_PEDIDO.map((e) => (
                  <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Fecha pedido</label>
              <input name="fechaPedido" type="date" required defaultValue={formatDateInput(pedido.fechaPedido)} className="input" />
            </div>
            <div>
              <label className="label">Entrega estimada</label>
              <input name="fechaEntregaEstimada" type="date" defaultValue={formatDateInput(pedido.fechaEntregaEstimada)} className="input" />
            </div>
            <div>
              <label className="label">Entrega real</label>
              <input name="fechaEntregaReal" type="date" defaultValue={formatDateInput(pedido.fechaEntregaReal)} className="input" />
            </div>
            <div>
              <label className="label">Notas</label>
              <textarea name="notas" defaultValue={pedido.notas ?? ''} className="input" rows={2} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1">Guardar</button>
              <form action={deleteAction}>
                <button type="submit" className="btn-danger"
                  onClick={(e) => { if (!confirm('¿Eliminar pedido?')) e.preventDefault() }}>
                  Eliminar
                </button>
              </form>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Cantidad</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{Number(pedido.cantidad).toLocaleString('es-ES')}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Precio unitario</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(pedido.precioUnitario)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Total pedido</p>
              <p className="text-xl font-bold text-blue-600 mt-1">{formatCurrency(pedido.total)}</p>
            </div>
          </div>

          {pedido.fechaEntregaEstimada && (
            <div className="card p-4">
              <div className="flex gap-8 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Fecha pedido</p>
                  <p className="font-medium">{formatDate(pedido.fechaPedido)}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Entrega estimada</p>
                  <p className="font-medium">{formatDate(pedido.fechaEntregaEstimada)}</p>
                </div>
                {pedido.fechaEntregaReal && (
                  <div>
                    <p className="text-gray-500 text-xs">Entrega real</p>
                    <p className="font-medium">{formatDate(pedido.fechaEntregaReal)}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Receipt className="h-4 w-4" /> Facturas vinculadas ({pedido.facturas.length})
              </h2>
              <Link
                href={`/facturas/nueva?pedidoId=${pedido.id}&clienteId=${pedido.clienteId}${pedido.contratoId ? `&contratoId=${pedido.contratoId}` : ''}`}
                className="text-xs text-blue-600 hover:underline"
              >
                + Nueva factura
              </Link>
            </div>
            <table className="w-full">
              <tbody>
                {pedido.facturas.length === 0 && (
                  <tr><td className="px-4 py-6 text-center text-sm text-gray-400">Sin facturas</td></tr>
                )}
                {pedido.facturas.map((f) => (
                  <tr key={f.id} className="table-row">
                    <td className="table-td">
                      <Link href={`/facturas/${f.id}`} className="font-medium hover:text-blue-600">{f.numero}</Link>
                      <p className="text-xs text-gray-500">{formatDate(f.fechaEmision)}</p>
                    </td>
                    <td className="table-td text-right font-medium">{formatCurrency(f.total)}</td>
                    <td className="table-td">
                      <span className={`badge ${ESTADO_COLORS[f.estado]}`}>{ESTADO_LABELS[f.estado]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
