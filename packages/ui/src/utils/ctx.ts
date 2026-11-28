import type { Directive } from 'vue'
import { openMenu, type MenuItem } from '../stores/menu'

export type CtxSpec = { title?: string; items: MenuItem[] } | MenuItem[]
/** v-ctx="() => items | { title, items }" — abre el menú de vidrio con clic derecho (o tecla de menú). El elemento más interno gana. */
export const vCtx: Directive<HTMLElement, () => CtxSpec> = {
  mounted(el, b) {
    ;(el as any)._ctx = b.value
    el.addEventListener('contextmenu', (e) => {
      const t = e.target as HTMLElement
      if (t.closest('input,textarea,[contenteditable]') ) return
      e.preventDefault(); e.stopPropagation()
      const spec = (el as any)._ctx()
      const items = Array.isArray(spec) ? spec : spec.items
      const rect = el.getBoundingClientRect()
      openMenu(items, e.clientX || rect.left + 24, e.clientY || rect.bottom, { title: Array.isArray(spec) ? '' : spec.title })
    })
  },
  updated(el, b) { (el as any)._ctx = b.value },
}
