import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Printer } from 'lucide-react'
import {
  formatCurrency, formatDate, formatDateInput,
  ESTADO_COLORS, ESTADO_LABELS, ESTADO_FACTURA,
} from '@/lib/utils'
import { actualizarFactura, eliminarFactura } from '../actions'

export default async function FacturaDetailPage({ params }: { params: { id: string } }) {
  const factura = await prisma.factura.findUnique({
    where: { id: params.id },
    include: {
      cliente:  true,
      pedido:   true,
    },
  })

  if (!factura) notFound()

  const [clientes, pedidos, contratos] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.pedido.findMany({ orderBy: { createdAt: 'desc' }, include: { cliente: true } }),
    prisma.contrato.findMany({ orderBy: { numero: 'asc' }, include: { cliente: true } }),
  ])

  const updateAction = actualizarFactura.bind(null, factura.id)
  const deleteAction = eliminarFactura.bind(null, factura.id)

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/facturas" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{factura.numero}</h1>
            <Link href={`/clientes/${factura.clienteId}`} className="text-sm text-blue-600 hover:underline">
              {factura.cliente.empresa ?? factura.cliente.nombre}
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`badge ${ESTADO_COLORS[factura.estado]}`}>{ESTADO_LABELS[factura.estado]}</span>
          <button
            onClick={() => window.print()}
            className="btn-secondary"
            title="Imprimir factura"
          >
            <Printer className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Editar factura</h2>
          <form action={updateAction} className="space-y-4">
            <div>
              <label className="label">Cliente *</label>
              <select name="clienteId" required defaultValue={factura.clienteId} className="input">
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Pedido vinculado</label>
              <select name="pedidoId" defaultValue={factura.pedidoId ?? ''} className="input">
                <option value="">Sin pedido</option>
                {pedidos.map((p) => (
                  <option key={p.id} value={p.id}>{p.numero} – {p.cliente.empresa ?? p.cliente.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Contrato vinculado</label>
              <select name="contratoId" defaultValue={factura.contratoId ?? ''} className="input">
                <option value="">Sin contrato</option>
                {contratos.map((c) => (
                  <option key={c.id} value={c.id}>{c.numero} – {c.cliente.empresa ?? c.cliente.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Subtotal (€) *</label>
              <input name="subtotal" type="number" step="0.01" required defaultValue={Number(factura.subtotal)} className="input" />
            </div>
            <div>
              <label className="label">IVA (€)</label>
              <input name="impuestos" type="number" step="0.01" defaultValue={Number(factura.impuestos)} className="input" />
            </div>
            <div>
              <label className="label">Estado</label>
              <select name="estado" defaultValue={factura.estado} className="input">
                {ESTADO_FACTURA.map((e) => (
                  <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Fecha emisión *</label>
              <input name="fechaEmision" type="date" required defaultValue={formatDateInput(factura.fechaEmision)} className="input" />
            </div>
            <div>
              <label className="label">Fecha vencimiento</label>
              <input name="fechaVencimiento" type="date" defaultValue={formatDateInput(factura.fechaVencimiento)} className="input" />
            </div>
            <div>
              <label className="label">Notas</label>
              <textarea name="notas" defaultValue={factura.notas ?? ''} className="input" rows={2} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1">Guardar</button>
              <form action={deleteAction}>
                <button type="submit" className="btn-danger"
                  onClick={(e) => { if (!confirm('¿Eliminar factura?')) e.preventDefault() }}>
                  Eliminar
                </button>
              </form>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6" id="factura-print">
            <div className="flex justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">FACTURA</h3>
                <p className="text-sm font-medium text-gray-600">{factura.numero}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-gray-500">Fecha emisión: <span className="text-gray-900 font-medium">{formatDate(factura.fechaEmision)}</span></p>
                {factura.fechaVencimiento && (
                  <p className="text-gray-500">Vencimiento: <span className="text-gray-900 font-medium">{formatDate(factura.fechaVencimiento)}</span></p>
                )}
              </div>
            </div>

            <div className="mb-6 p-4 rounded-lg bg-gray-50">
              <p className="text-xs text-gray-500 mb-1">CLIENTE</p>
              <p className="font-semibold text-gray-900">{factura.cliente.empresa ?? factura.cliente.nombre}</p>
              {factura.cliente.empresa && <p className="text-sm text-gray-600">{factura.cliente.nombre}</p>}
              {factura.cliente.email && <p className="text-sm text-gray-500">{factura.cliente.email}</p>}
              {factura.cliente.direccion && <p className="text-sm text-gray-500">{factura.cliente.direccion}</p>}
              {factura.cliente.ciudad && <p className="text-sm text-gray-500">{factura.cliente.ciudad}, {factura.cliente.pais}</p>}
            </div>

            {factura.pedido && (
              <div className="mb-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-gray-500 font-medium">Concepto</th>
                      <th className="text-right py-2 text-gray-500 font-medium">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100">
                      <td className="py-3">
                        <p className="font-medium text-gray-900">{factura.pedido.descripcion}</p>
                        <p className="text-xs text-gray-500">{factura.pedido.numero}</p>
                      </td>
                      <td className="py-3 text-right">{formatCurrency(factura.subtotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">{formatCurrency(factura.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">IVA</span>
                <span className="font-medium">{formatCurrency(factura.impuestos)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold">
                <span>TOTAL</span>
                <span className="text-blue-600">{formatCurrency(factura.total)}</span>
              </div>
            </div>

            {factura.notas && (
              <div className="mt-6 p-3 rounded bg-yellow-50 text-sm text-gray-600">
                <p className="text-xs font-medium text-gray-500 mb-1">NOTAS</p>
                {factura.notas}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
