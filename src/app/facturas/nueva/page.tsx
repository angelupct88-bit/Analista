import { prisma } from '@/lib/prisma'
import { crearFactura } from '../actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NuevaFacturaPage({
  searchParams,
}: {
  searchParams: { clienteId?: string; pedidoId?: string; contratoId?: string }
}) {
  const [clientes, pedidos, contratos] = await Promise.all([
    prisma.cliente.findMany({ where: { estado: 'activo' }, orderBy: { nombre: 'asc' } }),
    prisma.pedido.findMany({
      where: { estado: { in: ['completado', 'en_proceso'] } },
      orderBy: { createdAt: 'desc' },
      include: { cliente: true },
    }),
    prisma.contrato.findMany({
      where: { estado: 'activo' },
      orderBy: { numero: 'asc' },
      include: { cliente: true },
    }),
  ])

  const pedidoSeleccionado = searchParams.pedidoId
    ? pedidos.find((p) => p.id === searchParams.pedidoId)
    : null

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/facturas" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nueva factura</h1>
      </div>

      <form action={crearFactura} className="card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Cliente *</label>
            <select name="clienteId" required defaultValue={searchParams.clienteId ?? pedidoSeleccionado?.clienteId ?? ''} className="input">
              <option value="">Seleccionar cliente...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Pedido vinculado (opcional)</label>
            <select name="pedidoId" defaultValue={searchParams.pedidoId ?? ''} className="input">
              <option value="">Sin pedido vinculado</option>
              {pedidos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.numero} – {p.cliente.empresa ?? p.cliente.nombre} ({Number(p.total).toFixed(2)} €)
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Contrato vinculado (opcional)</label>
            <select name="contratoId" defaultValue={searchParams.contratoId ?? ''} className="input">
              <option value="">Sin contrato vinculado</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.numero} – {c.cliente.empresa ?? c.cliente.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Subtotal (€) *</label>
            <input
              name="subtotal"
              type="number"
              step="0.01"
              min="0"
              required
              className="input"
              defaultValue={pedidoSeleccionado ? Number(pedidoSeleccionado.total).toFixed(2) : ''}
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="label">IVA (€)</label>
            <input name="impuestos" type="number" step="0.01" min="0" className="input" defaultValue="0" placeholder="0.00" />
          </div>
          <div>
            <label className="label">Estado</label>
            <select name="estado" defaultValue="borrador" className="input">
              <option value="borrador">Borrador</option>
              <option value="emitida">Emitida</option>
            </select>
          </div>
          <div>
            <label className="label">Fecha emisión *</label>
            <input name="fechaEmision" type="date" required className="input" defaultValue={today} />
          </div>
          <div className="col-span-2">
            <label className="label">Fecha vencimiento</label>
            <input name="fechaVencimiento" type="date" className="input" />
          </div>
          <div className="col-span-2">
            <label className="label">Notas</label>
            <textarea name="notas" className="input" rows={2} placeholder="Notas o condiciones de pago..." />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">Crear factura</button>
          <Link href="/facturas" className="btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
