'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function crearContrato(formData: FormData) {
  const count = await prisma.contrato.count()
  const year = new Date().getFullYear()
  const numero = `CON-${year}-${String(count + 1).padStart(3, '0')}`

  const data = {
    numero,
    clienteId:   String(formData.get('clienteId') ?? ''),
    descripcion: String(formData.get('descripcion') ?? '').trim(),
    valorTotal:  parseFloat(String(formData.get('valorTotal') ?? '0')),
    fechaInicio: new Date(String(formData.get('fechaInicio') ?? '')),
    fechaFin:    formData.get('fechaFin') ? new Date(String(formData.get('fechaFin'))) : null,
    estado:      String(formData.get('estado') ?? 'activo'),
    condiciones: String(formData.get('condiciones') ?? '').trim() || null,
    notas:       String(formData.get('notas') ?? '').trim() || null,
  }

  const contrato = await prisma.contrato.create({ data })
  revalidatePath('/contratos')
  redirect(`/contratos/${contrato.id}`)
}

export async function actualizarContrato(id: string, formData: FormData) {
  const data = {
    clienteId:   String(formData.get('clienteId') ?? ''),
    descripcion: String(formData.get('descripcion') ?? '').trim(),
    valorTotal:  parseFloat(String(formData.get('valorTotal') ?? '0')),
    fechaInicio: new Date(String(formData.get('fechaInicio') ?? '')),
    fechaFin:    formData.get('fechaFin') ? new Date(String(formData.get('fechaFin'))) : null,
    estado:      String(formData.get('estado') ?? 'activo'),
    condiciones: String(formData.get('condiciones') ?? '').trim() || null,
    notas:       String(formData.get('notas') ?? '').trim() || null,
  }

  await prisma.contrato.update({ where: { id }, data })
  revalidatePath(`/contratos/${id}`)
  revalidatePath('/contratos')
  redirect(`/contratos/${id}`)
}

export async function eliminarContrato(id: string) {
  await prisma.contrato.delete({ where: { id } })
  revalidatePath('/contratos')
  redirect('/contratos')
}
