import { prisma } from '@/lib/prisma'
import { crearContrato } from '../actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NuevoContratoPage({
  searchParams,
}: {
  searchParams: { clienteId?: string }
}) {
  const clientes = await prisma.cliente.findMany({
    where: { estado: 'activo' },
    orderBy: { nombre: 'asc' },
  })

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/contratos" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nuevo contrato</h1>
      </div>

      <form action={crearContrato} className="card p-6 space-y-5">
        <div>
          <label className="label">Cliente *</label>
          <select name="clienteId" required defaultValue={searchParams.clienteId ?? ''} className="input">
            <option value="">Seleccionar cliente...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.empresa ? `${c.empresa} – ${c.nombre}` : c.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Descripción *</label>
          <textarea name="descripcion" required className="input" rows={2} placeholder="Descripción del contrato..." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Valor total (€) *</label>
            <input name="valorTotal" type="number" step="0.01" min="0" required className="input" placeholder="0.00" />
          </div>
          <div>
            <label className="label">Estado</label>
            <select name="estado" defaultValue="activo" className="input">
              <option value="borrador">Borrador</option>
              <option value="activo">Activo</option>
            </select>
          </div>
          <div>
            <label className="label">Fecha inicio *</label>
            <input name="fechaInicio" type="date" required className="input" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div>
            <label className="label">Fecha fin</label>
            <input name="fechaFin" type="date" className="input" />
          </div>
        </div>
        <div>
          <label className="label">Condiciones</label>
          <textarea name="condiciones" className="input" rows={3} placeholder="Condiciones del contrato..." />
        </div>
        <div>
          <label className="label">Notas</label>
          <textarea name="notas" className="input" rows={2} placeholder="Notas internas..." />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">Crear contrato</button>
          <Link href="/contratos" className="btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
