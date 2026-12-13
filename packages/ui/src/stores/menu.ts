import { reactive, type InjectionKey } from 'vue'
import type { IconName } from '../icons/index'

export interface MenuItem {
  label?: string
  icon?: IconName
  danger?: boolean
  hint?: string
  divider?: boolean
  disabled?: boolean
  action?: () => void
  checked?: boolean
}

export function createMenuStore() {
  const menu = reactive({
    open: false,
    x: 0,
    y: 0,
    anchorTop: undefined as number | undefined,
    items: [] as MenuItem[],
    title: '' as string,
    align: 'left' as 'left' | 'right',
    returnFocus: null as HTMLElement | null,
  })

  function openMenu(items: MenuItem[], x: number, y: number, opts: { title?: string; align?: 'left' | 'right'; anchorTop?: number } = {}) {
    menu.items = items
    menu.x = x
    menu.y = y
    menu.anchorTop = opts.anchorTop
    menu.title = opts.title ?? ''
    menu.align = opts.align ?? 'left'
    menu.returnFocus = document.activeElement as HTMLElement
    menu.open = true
  }

  const closeMenu = () => {
    menu.open = false
  }

  return { menu, openMenu, closeMenu }
}

export type MenuStore = ReturnType<typeof createMenuStore>
export const NEBULA_MENU: InjectionKey<MenuStore> = Symbol('nebula-menu')
export const menuStore = createMenuStore()
export const { menu, openMenu, closeMenu } = menuStore
