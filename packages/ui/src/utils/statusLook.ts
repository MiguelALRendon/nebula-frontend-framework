import { computed } from 'vue'
import type { IconName } from '../icons'
import { warnOnce } from './chartScale'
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
  const own = { tone: resolveTone(tone), icon: toneIcon[resolveTone(tone)] }
  if (substate === undefined) return own
  if (!hasStatus(substate)) {
    if (substate.trim() === '') return own
    warnOnce(`Sub-estado no registrado: «${substate}». Se usa el tono indicado.`)
    return { ...own, raw: substate }
  }
  const { tone: registered, icon, labelKey } = resolveStatus(substate)
  return { tone: registered, icon: icon as IconName, labelKey }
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
