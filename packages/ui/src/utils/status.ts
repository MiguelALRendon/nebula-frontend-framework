import type { IconName } from '../icons'

export type StatusTone = 'success' | 'info' | 'warning' | 'error'
export interface StatusDefinition {
  tone: StatusTone
  icon: string
  labelKey: string
}
export type StatusTable = Record<string, StatusDefinition>

const tones: readonly StatusTone[] = ['success', 'info', 'warning', 'error']

const row = (id: string, tone: StatusTone, icon: IconName): [string, StatusDefinition] => [id, { tone, icon, labelKey: `nebula.status.${id}` }]

const statuses = new Map<string, StatusDefinition>([
  row('borrador', 'info', 'file-pen-line'),
  row('pendiente', 'info', 'clock'),
  row('en-revision', 'info', 'eye'),
  row('enviado', 'info', 'send'),
  row('en-proceso', 'info', 'loader'),
  row('programado', 'info', 'calendar-clock'),
  row('archivado', 'info', 'archive'),
  row('inactivo', 'info', 'circle-dashed'),
  row('guardando', 'info', 'save'),
  row('en-cola', 'info', 'list-ordered'),
  row('subiendo', 'info', 'upload'),
  row('aprobado', 'success', 'success'),
  row('pagado', 'success', 'badge-check'),
  row('completado', 'success', 'check-check'),
  row('activo', 'success', 'circle-check-big'),
  row('entregado', 'success', 'package-check'),
  row('conciliado', 'success', 'git-compare'),
  row('guardado', 'success', 'success'),
  row('en-linea', 'success', 'wifi'),
  row('por-vencer', 'warning', 'clock-alert'),
  row('parcial', 'warning', 'circle-dot-dashed'),
  row('en-espera', 'warning', 'pause'),
  row('suspendido', 'warning', 'circle-pause'),
  row('con-observaciones', 'warning', 'warning'),
  row('ocupado', 'warning', 'circle-minus'),
  row('cancelado', 'error', 'error'),
  row('rechazado', 'error', 'ban'),
  row('vencido', 'error', 'octagon-alert'),
  row('fallido', 'error', 'circle-alert'),
  row('anulado', 'error', 'file-x'),
  row('bloqueado', 'error', 'lock'),
  row('desconectado', 'error', 'wifi-off'),
])

export function resolveStatus(id: string): StatusDefinition {
  const found = statuses.get(id)
  if (!found) throw new Error(`Sub-estado desconocido: ${id}`)
  return { ...found }
}

export function hasStatus(id: string): boolean {
  return statuses.has(id)
}

const filled = (value: unknown) => typeof value === 'string' && value.trim() !== ''

export function registerStatuses(table: StatusTable): void {
  if (Array.isArray(table)) throw new Error('La tabla de sub-estados no puede ser un arreglo')
  const entries = Object.entries(table).map(([id, definition]) => [id, { ...definition }] as const)
  const taken = new Set([...statuses.keys()].map((id) => id.toLowerCase()))
  for (const [id, definition] of entries) {
    if (!filled(id) || id !== id.trim()) throw new Error(`Id de sub-estado no válido: «${id}»`)
    if (!tones.includes(definition.tone)) throw new Error(`Tono no permitido en ${id}: ${definition.tone}`)
    if (!filled(definition.icon)) throw new Error(`Falta el icono en ${id}`)
    if (!filled(definition.labelKey)) throw new Error(`Falta la clave de texto en ${id}`)
    if (taken.has(id.toLowerCase())) throw new Error(`Sub-estado ya registrado: ${id}`)
    taken.add(id.toLowerCase())
  }
  for (const [id, definition] of entries) statuses.set(id, definition)
}
