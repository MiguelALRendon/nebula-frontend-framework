import { reactive } from 'vue'
import type { IconName } from '../icons/index'

export interface MenuItem { label?: string; icon?: IconName; danger?: boolean; hint?: string; divider?: boolean; disabled?: boolean; action?: () => void; checked?: boolean }
/** Menú de vidrio global (contextual y desplegable). Escala desde (x,y). */
export const menu = reactive({ open: false, x: 0, y: 0, items: [] as MenuItem[], title: '' as string, align: 'left' as 'left' | 'right', returnFocus: null as HTMLElement | null })

export function openMenu(items: MenuItem[], x: number, y: number, opts: { title?: string; align?: 'left' | 'right' } = {}) {
  menu.items = items; menu.x = x; menu.y = y; menu.title = opts.title ?? ''; menu.align = opts.align ?? 'left'
  menu.returnFocus = document.activeElement as HTMLElement
  menu.open = true
}
export const closeMenu = () => { menu.open = false }
