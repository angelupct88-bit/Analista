'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function crearCliente(formData: FormData) {
  const data = {
    nombre:   String(formData.get('nombre') ?? '').trim(),
    empresa:  String(formData.get('empresa') ?? '').trim() || null,
    email:    String(formData.get('email') ?? '').trim() || null,
    telefono: String(formData.get('telefono') ?? '').trim() || null,
    direccion: String(formData.get('direccion') ?? '').trim() || null,
    ciudad:   String(formData.get('ciudad') ?? '').trim() || null,
    pais:     String(formData.get('pais') ?? 'España').trim(),
    notas:    String(formData.get('notas') ?? '').trim() || null,
    estado:   'activo',
  }

  if (!data.nombre) throw new Error('El nombre es obligatorio')

  const cliente = await prisma.cliente.create({ data })
  revalidatePath('/clientes')
  redirect(`/clientes/${cliente.id}`)
}

export async function actualizarCliente(id: string, formData: FormData) {
  const data = {
    nombre:   String(formData.get('nombre') ?? '').trim(),
    empresa:  String(formData.get('empresa') ?? '').trim() || null,
    email:    String(formData.get('email') ?? '').trim() || null,
    telefono: String(formData.get('telefono') ?? '').trim() || null,
    direccion: String(formData.get('direccion') ?? '').trim() || null,
    ciudad:   String(formData.get('ciudad') ?? '').trim() || null,
    pais:     String(formData.get('pais') ?? 'España').trim(),
    notas:    String(formData.get('notas') ?? '').trim() || null,
    estado:   String(formData.get('estado') ?? 'activo'),
  }

  await prisma.cliente.update({ where: { id }, data })
  revalidatePath(`/clientes/${id}`)
  revalidatePath('/clientes')
  redirect(`/clientes/${id}`)
}

export async function eliminarCliente(id: string) {
  await prisma.cliente.delete({ where: { id } })
  revalidatePath('/clientes')
  redirect('/clientes')
}
