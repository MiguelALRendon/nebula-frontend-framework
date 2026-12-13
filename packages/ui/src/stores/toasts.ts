import { reactive, type InjectionKey } from 'vue'
import type { IconName } from '../icons/index'

export type ToastTone = 'success' | 'info' | 'warning' | 'error'
export interface Toast {
  id: number
  tone: ToastTone
  title: string
  text?: string
  icon: IconName
  ttl: number
}
const iconFor: Record<ToastTone, IconName> = { success: 'success', info: 'info', warning: 'warning', error: 'error' }

export function createToastsStore() {
  const toasts = reactive<Toast[]>([])
  let n = 0

  const dismiss = (id: number) => {
    const i = toasts.findIndex((t) => t.id === id)
    if (i >= 0) toasts.splice(i, 1)
  }

  function notify(tone: ToastTone, title: string, text?: string, ttl = 5200) {
    const t: Toast = { id: ++n, tone, title, text, icon: iconFor[tone], ttl }
    toasts.push(t)
    if (toasts.length > 4) toasts.shift()
    window.setTimeout(() => dismiss(t.id), ttl)
  }

  return { toasts, notify, dismiss }
}

export type ToastsStore = ReturnType<typeof createToastsStore>
export const NEBULA_TOASTS: InjectionKey<ToastsStore> = Symbol('nebula-toasts')
export const toastsStore = createToastsStore()
export const { toasts, notify, dismiss } = toastsStore
