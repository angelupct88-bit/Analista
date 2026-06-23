import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const cliente = await prisma.cliente.create({
    data: {
      nombre: 'María García',
      empresa: 'TechCorp S.L.',
      email: 'maria@techcorp.es',
      telefono: '+34 600 123 456',
      ciudad: 'Madrid',
      estado: 'activo',
    },
  })

  const contrato = await prisma.contrato.create({
    data: {
      numero: 'CON-2024-001',
      clienteId: cliente.id,
      descripcion: 'Contrato de servicios de consultoría anual',
      valorTotal: 24000,
      fechaInicio: new Date('2024-01-01'),
      fechaFin: new Date('2024-12-31'),
      estado: 'activo',
    },
  })

  const pedido = await prisma.pedido.create({
    data: {
      numero: 'PED-2024-001',
      clienteId: cliente.id,
      contratoId: contrato.id,
      descripcion: 'Consultoría enero - desarrollo módulo ventas',
      cantidad: 40,
      precioUnitario: 75,
      total: 3000,
      estado: 'completado',
      fechaEntregaEstimada: new Date('2024-01-31'),
      fechaEntregaReal: new Date('2024-01-29'),
    },
  })

  await prisma.factura.create({
    data: {
      numero: 'FAC-2024-001',
      clienteId: cliente.id,
      pedidoId: pedido.id,
      contratoId: contrato.id,
      subtotal: 3000,
      impuestos: 630,
      total: 3630,
      estado: 'pagada',
      fechaEmision: new Date('2024-01-31'),
      fechaVencimiento: new Date('2024-02-28'),
    },
  })

  console.log('Seed completado.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
