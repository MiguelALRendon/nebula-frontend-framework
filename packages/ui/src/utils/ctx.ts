import type { Directive } from 'vue'
import { openMenu, type MenuItem, type MenuStore } from '../stores/menu'

export type CtxSpec = { title?: string; items: MenuItem[] } | MenuItem[]

export function createCtxDirective(open: MenuStore['openMenu']): Directive<HTMLElement, () => CtxSpec> {
  const bound = new WeakMap<HTMLElement, { spec: () => CtxSpec; listener: (event: MouseEvent) => void; keyListener: (event: KeyboardEvent) => void }>()
  return {
    mounted(el, binding) {
      const listener = (event: MouseEvent) => {
        const target = event.target as HTMLElement
        if (target.closest('input,textarea,[contenteditable]')) return
        const spec = bound.get(el)!.spec()
        const items = Array.isArray(spec) ? spec : spec.items
        if (!items.length) return
        event.preventDefault()
        event.stopPropagation()
        const rect = el.getBoundingClientRect()
        open(items, event.clientX || rect.left + 24, event.clientY || rect.bottom, { title: Array.isArray(spec) ? '' : spec.title })
      }
      const keyListener = (event: KeyboardEvent) => {
        const isMenuKey = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')
        if (!isMenuKey || event.target !== el) return
        const spec = bound.get(el)!.spec()
        const items = Array.isArray(spec) ? spec : spec.items
        if (!items.length) return
        event.preventDefault()
        event.stopPropagation()
        const rect = el.getBoundingClientRect()
        open(items, rect.left + 24, rect.bottom, { title: Array.isArray(spec) ? '' : spec.title })
      }
      bound.set(el, { spec: binding.value, listener, keyListener })
      el.addEventListener('contextmenu', listener)
      el.addEventListener('keydown', keyListener)
    },
    updated(el, binding) {
      const entry = bound.get(el)
      if (entry) entry.spec = binding.value
    },
    unmounted(el) {
      const entry = bound.get(el)
      if (!entry) return
      el.removeEventListener('contextmenu', entry.listener)
      el.removeEventListener('keydown', entry.keyListener)
      bound.delete(el)
    },
  }
}

export const vCtx = createCtxDirective(openMenu)
