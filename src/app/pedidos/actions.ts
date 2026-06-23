'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function crearPedido(formData: FormData) {
  const count = await prisma.pedido.count()
  const year = new Date().getFullYear()
  const numero = `PED-${year}-${String(count + 1).padStart(3, '0')}`

  const cantidad       = parseFloat(String(formData.get('cantidad') ?? '0'))
  const precioUnitario = parseFloat(String(formData.get('precioUnitario') ?? '0'))

  const data = {
    numero,
    clienteId:            String(formData.get('clienteId') ?? ''),
    contratoId:           formData.get('contratoId') ? String(formData.get('contratoId')) : null,
    descripcion:          String(formData.get('descripcion') ?? '').trim(),
    cantidad,
    precioUnitario,
    total:                cantidad * precioUnitario,
    estado:               String(formData.get('estado') ?? 'pendiente'),
    fechaPedido:          new Date(String(formData.get('fechaPedido') ?? new Date().toISOString())),
    fechaEntregaEstimada: formData.get('fechaEntregaEstimada') ? new Date(String(formData.get('fechaEntregaEstimada'))) : null,
    notas:                String(formData.get('notas') ?? '').trim() || null,
  }

  const pedido = await prisma.pedido.create({ data })
  revalidatePath('/pedidos')
  redirect(`/pedidos/${pedido.id}`)
}

export async function actualizarPedido(id: string, formData: FormData) {
  const cantidad       = parseFloat(String(formData.get('cantidad') ?? '0'))
  const precioUnitario = parseFloat(String(formData.get('precioUnitario') ?? '0'))

  const data = {
    clienteId:            String(formData.get('clienteId') ?? ''),
    contratoId:           formData.get('contratoId') ? String(formData.get('contratoId')) : null,
    descripcion:          String(formData.get('descripcion') ?? '').trim(),
    cantidad,
    precioUnitario,
    total:                cantidad * precioUnitario,
    estado:               String(formData.get('estado') ?? 'pendiente'),
    fechaPedido:          new Date(String(formData.get('fechaPedido') ?? new Date().toISOString())),
    fechaEntregaEstimada: formData.get('fechaEntregaEstimada') ? new Date(String(formData.get('fechaEntregaEstimada'))) : null,
    fechaEntregaReal:     formData.get('fechaEntregaReal') ? new Date(String(formData.get('fechaEntregaReal'))) : null,
    notas:                String(formData.get('notas') ?? '').trim() || null,
  }

  await prisma.pedido.update({ where: { id }, data })
  revalidatePath(`/pedidos/${id}`)
  revalidatePath('/pedidos')
  redirect(`/pedidos/${id}`)
}

export async function eliminarPedido(id: string) {
  await prisma.pedido.delete({ where: { id } })
  revalidatePath('/pedidos')
  redirect('/pedidos')
}
