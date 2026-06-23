import { crearCliente } from '../actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NuevoClientePage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/clientes" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nuevo cliente</h1>
      </div>

      <form action={crearCliente} className="card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="label">Nombre *</label>
            <input name="nombre" required className="input" placeholder="Juan García" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="label">Empresa</label>
            <input name="empresa" className="input" placeholder="Empresa S.L." />
          </div>
          <div>
            <label className="label">Email</label>
            <input name="email" type="email" className="input" placeholder="juan@empresa.com" />
          </div>
          <div>
            <label className="label">Teléfono</label>
            <input name="telefono" className="input" placeholder="+34 600 000 000" />
          </div>
          <div className="col-span-2">
            <label className="label">Dirección</label>
            <input name="direccion" className="input" placeholder="Calle Mayor, 1" />
          </div>
          <div>
            <label className="label">Ciudad</label>
            <input name="ciudad" className="input" placeholder="Madrid" />
          </div>
          <div>
            <label className="label">País</label>
            <input name="pais" className="input" defaultValue="España" />
          </div>
          <div className="col-span-2">
            <label className="label">Notas</label>
            <textarea name="notas" className="input" rows={3} placeholder="Información adicional..." />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">Crear cliente</button>
          <Link href="/clientes" className="btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
