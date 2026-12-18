import { icons, type IconName } from '../icons'
import { statusLook } from './statusLook'
import type { NebulaTone } from './tones'

export interface StateInput {
  key?: string
  tone?: unknown
  icon?: string
  label?: string
}

export interface StateView {
  tone: NebulaTone
  icon: IconName
  text: string
}

const filled = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

export function resolveState(input: StateInput, translate: (key: string) => string): StateView | null {
  const key = filled(input.key) ? input.key : undefined
  const label = filled(input.label) ? input.label : undefined
  if (key === undefined && label === undefined && input.tone === undefined) return null
  const byKey = statusLook(key, undefined)
  const base = input.tone === undefined ? byKey : statusLook(undefined, input.tone)
  const ownIcon = typeof input.icon === 'string' && input.icon in icons ? (input.icon as IconName) : undefined
  const text = label ?? (byKey.labelKey ? translate(byKey.labelKey) : (key ?? translate(`nebula.tone.${base.tone}`)))
  return { tone: base.tone, icon: ownIcon ?? base.icon, text }
}
