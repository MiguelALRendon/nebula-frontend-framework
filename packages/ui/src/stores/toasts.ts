import { reactive, type InjectionKey } from 'vue'
import type { IconName } from '../icons/index'
import { notificationsStore, type NotificationsStore } from './notifications'
import { toneIcon, type NebulaTone } from '../utils/tones'

export type ToastTone = NebulaTone
export interface Toast {
  id: number
  tone: ToastTone
  title: string
  text?: string
  icon: IconName
  ttl: number
  substate?: string
}

const TOAST_TTL_MS = 5200
const TOAST_MAX = 4

export function createToastsStore(history: Pick<NotificationsStore, 'pushNotification'> = notificationsStore) {
  const toasts = reactive<Toast[]>([])
  const timers = new Map<number, number>()
  let n = 0

  const dismiss = (id: number) => {
    window.clearTimeout(timers.get(id))
    timers.delete(id)
    const i = toasts.findIndex((t) => t.id === id)
    if (i >= 0) toasts.splice(i, 1)
  }

  function notify(tone: ToastTone, title: string, text?: string, ttl = TOAST_TTL_MS, opts: { history?: boolean; substate?: string } = {}) {
    const t: Toast = { id: ++n, tone, title, text, icon: toneIcon[tone], ttl, substate: opts.substate }
    toasts.push(t)
    if (toasts.length > TOAST_MAX) dismiss(toasts[0].id)
    timers.set(
      t.id,
      window.setTimeout(() => dismiss(t.id), ttl),
    )
    if (opts.history !== false) history.pushNotification(tone, title, text)
  }

  return { toasts, notify, dismiss }
}

export type ToastsStore = ReturnType<typeof createToastsStore>
export const NEBULA_TOASTS: InjectionKey<ToastsStore> = Symbol('nebula-toasts')
export const toastsStore = createToastsStore()
export const { toasts, notify, dismiss } = toastsStore
