import { computed } from 'vue'
import type { IconName } from '../icons'
import { useI18n } from './i18n'
import { hasStatus, resolveStatus } from './status'
import { resolveTone, toneIcon, type NebulaTone } from './tones'

export interface StatusLook {
  tone: NebulaTone
  icon: IconName
  labelKey?: string
  raw?: string
}

export function statusLook(substate: string | undefined, tone: unknown): StatusLook {
  if (substate === undefined) return { tone: resolveTone(tone), icon: toneIcon[resolveTone(tone)] }
  if (!hasStatus(substate)) return { tone: 'info', icon: 'info', raw: substate }
  const { tone: own, icon, labelKey } = resolveStatus(substate)
  return { tone: own, icon: icon as IconName, labelKey }
}

export function useStatusLook(source: () => { substate?: string; tone?: unknown }) {
  const i18n = useI18n()
  return computed(() => {
    const { substate, tone } = source()
    const look = statusLook(substate, tone)
    const text = look.labelKey ? i18n.t(look.labelKey) : look.raw || i18n.t(`nebula.tone.${look.tone}`)
    return { ...look, text }
  })
}
