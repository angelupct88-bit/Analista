import { prisma } from '@/lib/prisma'
import { crearPedido } from '../actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NuevoPedidoPage({
  searchParams,
}: {
  searchParams: { clienteId?: string; contratoId?: string }
}) {
  const clientes = await prisma.cliente.findMany({
    where: { estado: 'activo' },
    orderBy: { nombre: 'asc' },
  })

  const contratos = await prisma.contrato.findMany({
    where: {
      estado: { in: ['activo', 'borrador'] },
      ...(searchParams.clienteId ? { clienteId: searchParams.clienteId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: { cliente: true },
  })

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/pedidos" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nuevo pedido</h1>
      </div>

      <form action={crearPedido} className="card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Cliente *</label>
            <select name="clienteId" required defaultValue={searchParams.clienteId ?? ''} className="input">
              <option value="">Seleccionar cliente...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Contrato (opcional)</label>
            <select name="contratoId" defaultValue={searchParams.contratoId ?? ''} className="input">
              <option value="">Sin contrato vinculado</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.numero} – {c.cliente.empresa ?? c.cliente.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Descripción *</label>
            <textarea name="descripcion" required className="input" rows={2} placeholder="Descripción del pedido..." />
          </div>
          <div>
            <label className="label">Cantidad *</label>
            <input name="cantidad" type="number" step="0.01" min="0" required className="input" placeholder="1" />
          </div>
          <div>
            <label className="label">Precio unitario (€) *</label>
            <input name="precioUnitario" type="number" step="0.01" min="0" required className="input" placeholder="0.00" />
          </div>
          <div>
            <label className="label">Estado</label>
            <select name="estado" defaultValue="pendiente" className="input">
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En proceso</option>
              <option value="completado">Completado</option>
            </select>
          </div>
          <div>
            <label className="label">Fecha de pedido *</label>
            <input name="fechaPedido" type="date" required className="input" defaultValue={today} />
          </div>
          <div className="col-span-2">
            <label className="label">Fecha de entrega estimada</label>
            <input name="fechaEntregaEstimada" type="date" className="input" />
          </div>
          <div className="col-span-2">
            <label className="label">Notas</label>
            <textarea name="notas" className="input" rows={2} placeholder="Notas internas..." />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">Crear pedido</button>
          <Link href="/pedidos" className="btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
