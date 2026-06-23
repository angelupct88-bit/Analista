import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, MapPin, Building2, Edit } from 'lucide-react'
import {
  formatCurrency, formatDate, ESTADO_COLORS, ESTADO_LABELS, ESTADO_CLIENTE,
} from '@/lib/utils'
import { actualizarCliente, eliminarCliente } from '../actions'

export default async function ClienteDetailPage({ params }: { params: { id: string } }) {
  const cliente = await prisma.cliente.findUnique({
    where: { id: params.id },
    include: {
      contratos: { orderBy: { createdAt: 'desc' } },
      pedidos:   { orderBy: { createdAt: 'desc' }, take: 10, include: { contrato: true } },
      facturas:  { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  })

  if (!cliente) notFound()

  const updateAction = actualizarCliente.bind(null, cliente.id)
  const deleteAction = eliminarCliente.bind(null, cliente.id)

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/clientes" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{cliente.nombre}</h1>
            {cliente.empresa && <p className="text-sm text-gray-500">{cliente.empresa}</p>}
          </div>
        </div>
        <span className={`badge ${ESTADO_COLORS[cliente.estado]}`}>{ESTADO_LABELS[cliente.estado]}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Edit className="h-4 w-4" /> Datos del cliente
          </h2>
          <form action={updateAction} className="space-y-4">
            <div>
              <label className="label">Nombre *</label>
              <input name="nombre" required defaultValue={cliente.nombre} className="input" />
            </div>
            <div>
              <label className="label">Empresa</label>
              <input name="empresa" defaultValue={cliente.empresa ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Email</label>
              <input name="email" type="email" defaultValue={cliente.email ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Teléfono</label>
              <input name="telefono" defaultValue={cliente.telefono ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Dirección</label>
              <input name="direccion" defaultValue={cliente.direccion ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Ciudad</label>
              <input name="ciudad" defaultValue={cliente.ciudad ?? ''} className="input" />
            </div>
            <div>
              <label className="label">País</label>
              <input name="pais" defaultValue={cliente.pais} className="input" />
            </div>
            <div>
              <label className="label">Estado</label>
              <select name="estado" defaultValue={cliente.estado} className="input">
                {ESTADO_CLIENTE.map((e) => (
                  <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Notas</label>
              <textarea name="notas" defaultValue={cliente.notas ?? ''} className="input" rows={3} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1">Guardar</button>
              <form action={deleteAction}>
                <button
                  type="submit"
                  className="btn-danger"
                  onClick={(e) => { if (!confirm('¿Eliminar cliente?')) e.preventDefault() }}
                >
                  Eliminar
                </button>
              </form>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {cliente.email && (
              <a href={`mailto:${cliente.email}`} className="flex items-center gap-1 hover:text-blue-600">
                <Mail className="h-4 w-4" /> {cliente.email}
              </a>
            )}
            {cliente.telefono && (
              <a href={`tel:${cliente.telefono}`} className="flex items-center gap-1 hover:text-blue-600">
                <Phone className="h-4 w-4" /> {cliente.telefono}
              </a>
            )}
            {cliente.ciudad && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {cliente.ciudad}
              </span>
            )}
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-900">Contratos ({cliente.contratos.length})</h2>
              <Link href={`/contratos/nuevo?clienteId=${cliente.id}`} className="text-xs text-blue-600 hover:underline">+ Nuevo</Link>
            </div>
            <table className="w-full">
              <tbody>
                {cliente.contratos.length === 0 && (
                  <tr><td className="px-4 py-6 text-center text-sm text-gray-400">Sin contratos</td></tr>
                )}
                {cliente.contratos.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td className="table-td">
                      <Link href={`/contratos/${c.id}`} className="font-medium hover:text-blue-600">{c.numero}</Link>
                      <p className="text-xs text-gray-500 truncate max-w-xs">{c.descripcion}</p>
                    </td>
                    <td className="table-td text-right">{formatCurrency(c.valorTotal)}</td>
                    <td className="table-td">
                      <span className={`badge ${ESTADO_COLORS[c.estado]}`}>{ESTADO_LABELS[c.estado]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-900">Pedidos recientes ({cliente.pedidos.length})</h2>
              <Link href={`/pedidos/nuevo?clienteId=${cliente.id}`} className="text-xs text-blue-600 hover:underline">+ Nuevo</Link>
            </div>
            <table className="w-full">
              <tbody>
                {cliente.pedidos.length === 0 && (
                  <tr><td className="px-4 py-6 text-center text-sm text-gray-400">Sin pedidos</td></tr>
                )}
                {cliente.pedidos.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="table-td">
                      <Link href={`/pedidos/${p.id}`} className="font-medium hover:text-blue-600">{p.numero}</Link>
                      <p className="text-xs text-gray-500 truncate max-w-xs">{p.descripcion}</p>
                    </td>
                    <td className="table-td text-right">{formatCurrency(p.total)}</td>
                    <td className="table-td">
                      <span className={`badge ${ESTADO_COLORS[p.estado]}`}>{ESTADO_LABELS[p.estado]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-900">Facturas recientes ({cliente.facturas.length})</h2>
              <Link href={`/facturas/nueva?clienteId=${cliente.id}`} className="text-xs text-blue-600 hover:underline">+ Nueva</Link>
            </div>
            <table className="w-full">
              <tbody>
                {cliente.facturas.length === 0 && (
                  <tr><td className="px-4 py-6 text-center text-sm text-gray-400">Sin facturas</td></tr>
                )}
                {cliente.facturas.map((f) => (
                  <tr key={f.id} className="table-row">
                    <td className="table-td">
                      <Link href={`/facturas/${f.id}`} className="font-medium hover:text-blue-600">{f.numero}</Link>
                      <p className="text-xs text-gray-500">{formatDate(f.fechaEmision)}</p>
                    </td>
                    <td className="table-td text-right">{formatCurrency(f.total)}</td>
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
