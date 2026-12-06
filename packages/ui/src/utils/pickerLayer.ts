import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'

export interface Placement { x: number; y: number; width: number; maxHeight: number; flip: boolean }
export interface AnchorBox { left: number; top: number; bottom: number }
export interface Viewport { width: number; height: number }

const GAP = 8
const MAX_WIDTH = 332

export function placePopover(anchor: AnchorBox, popHeight: number, viewport: Viewport, preferredWidth = MAX_WIDTH): Placement {
  const width = Math.min(preferredWidth, viewport.width - 2 * GAP)
  const below = anchor.bottom + GAP
  const above = anchor.top - GAP - popHeight
  const lowest = viewport.height - GAP - popHeight
  const flip = below > lowest && anchor.top > viewport.height - anchor.bottom
  return {
    x: Math.max(GAP, Math.min(anchor.left, viewport.width - width - GAP)),
    y: Math.max(GAP, Math.min(flip ? above : below, lowest)),
    width,
    maxHeight: viewport.height - 2 * GAP,
    flip,
  }
}

export function usePickerLayer(anchor: Ref<HTMLElement | null>, pop: Ref<HTMLElement | null>, preferredWidth = MAX_WIDTH, field?: Ref<HTMLElement | null>) {
  const open = ref(false)
  const placement = ref<Placement>({ x: 0, y: 0, width: preferredWidth, maxHeight: 0, flip: false })

  async function place(): Promise<void> {
    const viewport = { width: window.innerWidth, height: window.innerHeight }
    placement.value = { ...placement.value, width: Math.min(preferredWidth, viewport.width - 2 * GAP), maxHeight: viewport.height - 2 * GAP }
    await nextTick()
    if (!pop.value || !anchor.value) return
    placement.value = placePopover(anchor.value.getBoundingClientRect(), pop.value.offsetHeight, viewport, preferredWidth)
  }

  const onField = (node: Node): boolean => !!anchor.value?.contains(node) || !!field?.value?.contains(node)

  function away(event: Event): void {
    const target = event.target as Node
    if (!pop.value?.contains(target) && !onField(target)) hide(false)
  }

  function onScroll(event: Event): void {
    if (pop.value?.contains(event.target as Node)) return
    void place()
  }

  let lostFocus: ReturnType<typeof setTimeout> | undefined
  let tabbing = false

  function onKeydown(event: KeyboardEvent): void {
    tabbing = event.key === 'Tab'
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null
    if (next) {
      if (pop.value?.contains(next)) return
      if (onField(next)) {
        if (tabbing) hide(false)
        return
      }
      hide(tabbing)
      return
    }
    clearTimeout(lostFocus)
    lostFocus = setTimeout(() => {
      const active = document.activeElement
      if (open.value && (!active || !pop.value?.contains(active))) hide()
    }, 0)
  }

  let watched: HTMLElement | null = null

  function unlisten(): void {
    document.removeEventListener('pointerdown', away, true)
    document.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', place)
    watched?.removeEventListener('focusout', onFocusOut)
    watched?.removeEventListener('keydown', onKeydown)
    watched = null
    tabbing = false
    clearTimeout(lostFocus)
  }

  async function show(): Promise<void> {
    if (open.value) return
    open.value = true
    document.addEventListener('pointerdown', away, true)
    document.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', place)
    await nextTick()
    watched = pop.value
    watched?.addEventListener('focusout', onFocusOut)
    watched?.addEventListener('keydown', onKeydown)
    await place()
    pop.value?.focus()
  }

  function hide(refocus = true): void {
    if (!open.value) return
    open.value = false
    unlisten()
    if (refocus) anchor.value?.focus()
  }

  onBeforeUnmount(unlisten)
  return { open, placement, show, hide, place }
}
