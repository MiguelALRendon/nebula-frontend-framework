import { computed, inject, onBeforeUnmount, onMounted, shallowRef, toRaw } from 'vue'
import { NEBULA_MENU, menuStore, type MenuItem } from '../stores/menu'
import { ANCHOR_GAP } from './popoverLayer'

export interface AnchoredMenuRequest {
  items: MenuItem[]
  align?: 'left' | 'right'
  title?: string
  frame?: HTMLElement | null
}

const inMenu = (node: EventTarget | Element | null): boolean => node instanceof Element && !!node.closest('[role="menu"]')

export function useAnchoredMenu(trigger: () => HTMLElement | null | undefined, request: () => AnchoredMenuRequest) {
  const store = inject(NEBULA_MENU, menuStore)
  const own = shallowRef<MenuItem[]>()
  const open = computed(() => store.menu.open && !!own.value && toRaw(store.menu.items) === own.value)
  let pressedWhileOpen = false

  const refocus = () => trigger()?.focus({ preventScroll: true })

  function close(): void {
    if (!open.value) return
    const hadFocus = inMenu(document.activeElement)
    store.closeMenu()
    if (hadFocus) refocus()
  }

  function reveal(): void {
    if (open.value) return
    const { items, frame, ...options } = request()
    if (!items.length) return
    own.value = [...items]
    refocus()
    const rect = (frame ?? trigger()!).getBoundingClientRect()
    const x = options.align === 'right' ? rect.right : rect.left
    store.openMenu(own.value, x, rect.bottom + ANCHOR_GAP, { ...options, anchorTop: rect.top })
  }

  function press(): void {
    const wasOpen = pressedWhileOpen || open.value
    pressedWhileOpen = false
    if (!wasOpen) return reveal()
    close()
    refocus()
  }

  const remember = (event: Event) => {
    pressedWhileOpen = open.value && !!trigger()?.contains(event.target as Node)
  }
  const forget = () => {
    pressedWhileOpen = false
  }
  const scrolled = (event: Event) => {
    if (!inMenu(event.target)) close()
  }

  onMounted(() => {
    window.addEventListener('pointerdown', remember, true)
    window.addEventListener('keydown', forget, true)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', scrolled, true)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('pointerdown', remember, true)
    window.removeEventListener('keydown', forget, true)
    window.removeEventListener('resize', close)
    window.removeEventListener('scroll', scrolled, true)
    if (open.value) store.closeMenu()
  })

  return { open, press, reveal }
}
