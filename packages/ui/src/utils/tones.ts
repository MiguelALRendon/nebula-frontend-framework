import type { IconName } from '../icons'

export type NebulaTone = 'success' | 'info' | 'warning' | 'error'

export const NEBULA_TONES: readonly NebulaTone[] = ['success', 'info', 'warning', 'error']

export const toneIcon: Record<NebulaTone, IconName> = { success: 'success', info: 'info', warning: 'warning', error: 'error' }

export const resolveTone = (value: unknown): NebulaTone => NEBULA_TONES.find((tone) => tone === value) ?? 'info'

export const toneClass = (value: unknown): string => `t-${resolveTone(value)}`

export const toneRole = (value: unknown): 'alert' | 'status' => (['warning', 'error'].includes(resolveTone(value)) ? 'alert' : 'status')
