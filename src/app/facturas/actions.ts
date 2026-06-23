'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function crearFactura(formData: FormData) {
  const count = await prisma.factura.count()
  const year = new Date().getFullYear()
  const numero = `FAC-${year}-${String(count + 1).padStart(3, '0')}`

  const subtotal   = parseFloat(String(formData.get('subtotal') ?? '0'))
  const impuestos  = parseFloat(String(formData.get('impuestos') ?? '0'))

  const data = {
    numero,
    clienteId:        String(formData.get('clienteId') ?? ''),
    pedidoId:         formData.get('pedidoId') ? String(formData.get('pedidoId')) : null,
    contratoId:       formData.get('contratoId') ? String(formData.get('contratoId')) : null,
    subtotal,
    impuestos,
    total:            subtotal + impuestos,
    estado:           String(formData.get('estado') ?? 'borrador'),
    fechaEmision:     new Date(String(formData.get('fechaEmision') ?? new Date().toISOString())),
    fechaVencimiento: formData.get('fechaVencimiento') ? new Date(String(formData.get('fechaVencimiento'))) : null,
    notas:            String(formData.get('notas') ?? '').trim() || null,
  }

  const factura = await prisma.factura.create({ data })
  revalidatePath('/facturas')
  redirect(`/facturas/${factura.id}`)
}

export async function actualizarFactura(id: string, formData: FormData) {
  const subtotal   = parseFloat(String(formData.get('subtotal') ?? '0'))
  const impuestos  = parseFloat(String(formData.get('impuestos') ?? '0'))

  const data = {
    clienteId:        String(formData.get('clienteId') ?? ''),
    pedidoId:         formData.get('pedidoId') ? String(formData.get('pedidoId')) : null,
    contratoId:       formData.get('contratoId') ? String(formData.get('contratoId')) : null,
    subtotal,
    impuestos,
    total:            subtotal + impuestos,
    estado:           String(formData.get('estado') ?? 'borrador'),
    fechaEmision:     new Date(String(formData.get('fechaEmision') ?? new Date().toISOString())),
    fechaVencimiento: formData.get('fechaVencimiento') ? new Date(String(formData.get('fechaVencimiento'))) : null,
    notas:            String(formData.get('notas') ?? '').trim() || null,
  }

  await prisma.factura.update({ where: { id }, data })
  revalidatePath(`/facturas/${id}`)
  revalidatePath('/facturas')
  redirect(`/facturas/${id}`)
}

export async function eliminarFactura(id: string) {
  await prisma.factura.delete({ where: { id } })
  revalidatePath('/facturas')
  redirect('/facturas')
}
