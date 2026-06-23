export function formatCurrency(value: number | string | { toNumber(): number }): string {
  const num = typeof value === 'object' ? value.toNumber() : Number(value)
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(num)
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '-'
  return new Intl.DateTimeFormat('es-ES').format(new Date(date))
}

export function formatDateInput(date: Date | string | null | undefined): string {
  if (!date) return ''
  return new Date(date).toISOString().split('T')[0]
}

export function generateNumero(prefix: string, count: number): string {
  const year = new Date().getFullYear()
  return `${prefix}-${year}-${String(count + 1).padStart(3, '0')}`
}

export const ESTADO_CLIENTE = ['activo', 'inactivo'] as const
export const ESTADO_CONTRATO = ['borrador', 'activo', 'finalizado', 'cancelado'] as const
export const ESTADO_PEDIDO = ['pendiente', 'en_proceso', 'completado', 'cancelado'] as const
export const ESTADO_FACTURA = ['borrador', 'emitida', 'pagada', 'vencida'] as const

export const ESTADO_LABELS: Record<string, string> = {
  activo: 'Activo',
  inactivo: 'Inactivo',
  borrador: 'Borrador',
  finalizado: 'Finalizado',
  cancelado: 'Cancelado',
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completado: 'Completado',
  emitida: 'Emitida',
  pagada: 'Pagada',
  vencida: 'Vencida',
}

export const ESTADO_COLORS: Record<string, string> = {
  activo: 'bg-green-100 text-green-800',
  inactivo: 'bg-gray-100 text-gray-600',
  borrador: 'bg-gray-100 text-gray-600',
  finalizado: 'bg-blue-100 text-blue-800',
  cancelado: 'bg-red-100 text-red-800',
  pendiente: 'bg-yellow-100 text-yellow-800',
  en_proceso: 'bg-blue-100 text-blue-800',
  completado: 'bg-green-100 text-green-800',
  emitida: 'bg-purple-100 text-purple-800',
  pagada: 'bg-green-100 text-green-800',
  vencida: 'bg-red-100 text-red-800',
}
