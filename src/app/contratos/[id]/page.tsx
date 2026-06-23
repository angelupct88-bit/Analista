import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import {
  formatCurrency, formatDate, formatDateInput,
  ESTADO_COLORS, ESTADO_LABELS, ESTADO_CONTRATO,
} from '@/lib/utils'
import { actualizarContrato, eliminarContrato } from '../actions'

export default async function ContratoDetailPage({ params }: { params: { id: string } }) {
  const contrato = await prisma.contrato.findUnique({
    where: { id: params.id },
    include: {
      cliente: true,
      pedidos: { orderBy: { createdAt: 'desc' }, include: { facturas: true } },
    },
  })

  if (!contrato) notFound()

  const clientes = await prisma.cliente.findMany({ orderBy: { nombre: 'asc' } })

  const updateAction = actualizarContrato.bind(null, contrato.id)
  const deleteAction = eliminarContrato.bind(null, contrato.id)

  const totalPedidos = contrato.pedidos.reduce((s, p) => s + Number(p.total), 0)

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/contratos" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{contrato.numero}</h1>
            <Link href={`/clientes/${contrato.clienteId}`} className="text-sm text-blue-600 hover:underline">
              {contrato.cliente.empresa ?? contrato.cliente.nombre}
            </Link>
          </div>
        </div>
        <span className={`badge ${ESTADO_COLORS[contrato.estado]}`}>{ESTADO_LABELS[contrato.estado]}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Editar contrato</h2>
          <form action={updateAction} className="space-y-4">
            <div>
              <label className="label">Cliente *</label>
              <select name="clienteId" required defaultValue={contrato.clienteId} className="input">
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Descripción *</label>
              <textarea name="descripcion" required defaultValue={contrato.descripcion} className="input" rows={2} />
            </div>
            <div>
              <label className="label">Valor total (€) *</label>
              <input name="valorTotal" type="number" step="0.01" required defaultValue={Number(contrato.valorTotal)} className="input" />
            </div>
            <div>
              <label className="label">Estado</label>
              <select name="estado" defaultValue={contrato.estado} className="input">
                {ESTADO_CONTRATO.map((e) => (
                  <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Fecha inicio *</label>
              <input name="fechaInicio" type="date" required defaultValue={formatDateInput(contrato.fechaInicio)} className="input" />
            </div>
            <div>
              <label className="label">Fecha fin</label>
              <input name="fechaFin" type="date" defaultValue={formatDateInput(contrato.fechaFin)} className="input" />
            </div>
            <div>
              <label className="label">Condiciones</label>
              <textarea name="condiciones" defaultValue={contrato.condiciones ?? ''} className="input" rows={3} />
            </div>
            <div>
              <label className="label">Notas</label>
              <textarea name="notas" defaultValue={contrato.notas ?? ''} className="input" rows={2} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1">Guardar</button>
              <form action={deleteAction}>
                <button type="submit" className="btn-danger"
                  onClick={(e) => { if (!confirm('¿Eliminar contrato?')) e.preventDefault() }}>
                  Eliminar
                </button>
              </form>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Valor contrato</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(contrato.valorTotal)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Ejecutado</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(totalPedidos)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Restante</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(Number(contrato.valorTotal) - totalPedidos)}</p>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-900">Pedidos ({contrato.pedidos.length})</h2>
              <Link href={`/pedidos/nuevo?contratoId=${contrato.id}&clienteId=${contrato.clienteId}`}
                className="text-xs text-blue-600 hover:underline">+ Nuevo pedido</Link>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-th">Pedido</th>
                  <th className="table-th">Descripción</th>
                  <th className="table-th">Fecha</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th">Estado</th>
                </tr>
              </thead>
              <tbody>
                {contrato.pedidos.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">Sin pedidos</td></tr>
                )}
                {contrato.pedidos.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="table-td">
                      <Link href={`/pedidos/${p.id}`} className="font-medium hover:text-blue-600">{p.numero}</Link>
                    </td>
                    <td className="table-td text-gray-500 truncate max-w-xs">{p.descripcion}</td>
                    <td className="table-td text-gray-500">{formatDate(p.fechaPedido)}</td>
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
      </div>
    </div>
  )
}
