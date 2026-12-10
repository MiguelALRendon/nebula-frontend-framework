import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'

export interface Placement { x: number; y: number; width: number; maxHeight: number; flip: boolean; tight?: boolean }
export interface AnchorBox { left: number; top: number; bottom: number }
export interface Viewport { width: number; height: number }
export interface LayerOptions { takeFocus?: boolean; field?: Ref<HTMLElement | null>; fitSide?: boolean }

const GAP = 8
const MAX_WIDTH = 332
const MIN_LIST_HEIGHT = 68
const TIGHT_LIST_HEIGHT = 60

const clampX = (anchor: AnchorBox, width: number, viewport: Viewport): number => Math.max(GAP, Math.min(anchor.left, viewport.width - width - GAP))

export function placePopover(anchor: AnchorBox, popHeight: number, viewport: Viewport, preferredWidth = MAX_WIDTH): Placement {
  const width = Math.min(preferredWidth, viewport.width - 2 * GAP)
  const below = anchor.bottom + GAP
  const above = anchor.top - GAP - popHeight
  const lowest = viewport.height - GAP - popHeight
  const flip = below > lowest && anchor.top > viewport.height - anchor.bottom
  return {
    x: clampX(anchor, width, viewport),
    y: Math.max(GAP, Math.min(flip ? above : below, lowest)),
    width,
    maxHeight: viewport.height - 2 * GAP,
    flip,
  }
}

export function placeBeside(anchor: AnchorBox, popHeight: number, viewport: Viewport, preferredWidth = MAX_WIDTH): Placement {
  const width = Math.min(preferredWidth, viewport.width - 2 * GAP)
  const roomBelow = viewport.height - anchor.bottom
  const roomAbove = anchor.top
  const spaceBelow = roomBelow - 2 * GAP
  const spaceAbove = roomAbove - 2 * GAP
  const tight = Math.max(spaceBelow, spaceAbove) < MIN_LIST_HEIGHT
  const gap = tight ? 0 : GAP
  const flip = tight ? roomAbove > roomBelow : popHeight > spaceBelow && spaceAbove > spaceBelow
  const maxHeight = tight ? Math.max(TIGHT_LIST_HEIGHT, flip ? roomAbove : roomBelow) : Math.max(MIN_LIST_HEIGHT, flip ? spaceAbove : spaceBelow)
  const height = Math.min(popHeight, maxHeight)
  const y = flip ? anchor.top - gap - height : anchor.bottom + gap
  return { x: clampX(anchor, width, viewport), y: Math.max(gap, Math.min(y, viewport.height - gap - height)), width, maxHeight, flip, tight }
}

export function usePopoverLayer(anchor: Ref<HTMLElement | null>, pop: Ref<HTMLElement | null>, preferredWidth: number | (() => number) = MAX_WIDTH, options: LayerOptions = {}) {
  const takeFocus = options.takeFocus ?? true
  const position = options.fitSide ? placeBeside : placePopover
  const open = ref(false)
  const widthOf = (): number => (typeof preferredWidth === 'function' ? preferredWidth() : preferredWidth)
  const placement = ref<Placement>({ x: 0, y: 0, width: widthOf(), maxHeight: 0, flip: false })

  async function place(): Promise<void> {
    const viewport = { width: window.innerWidth, height: window.innerHeight }
    placement.value = { ...placement.value, width: Math.min(widthOf(), viewport.width - 2 * GAP), maxHeight: viewport.height - 2 * GAP }
    await nextTick()
    if (!pop.value || !anchor.value) return
    placement.value = position(anchor.value.getBoundingClientRect(), pop.value.offsetHeight, viewport, widthOf())
  }

  const onField = (node: Node): boolean => !!anchor.value?.contains(node) || !!options.field?.value?.contains(node)
  const inside = (node: Node): boolean => !!pop.value?.contains(node) || onField(node)

  function away(event: Event): void {
    if (!inside(event.target as Node)) hide(false)
  }

  function onScroll(event: Event): void {
    if (pop.value?.contains(event.target as Node)) return
    void place()
  }

  let lostFocus: ReturnType<typeof setTimeout> | undefined
  let tabbing = false

  function deferCheck(keeps: (active: Element) => boolean, refocus: boolean): void {
    clearTimeout(lostFocus)
    lostFocus = setTimeout(() => {
      const active = document.activeElement
      if (open.value && (!active || !keeps(active))) hide(refocus)
    }, 0)
  }

  function onKeydown(event: KeyboardEvent): void {
    tabbing = event.key === 'Tab'
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null
    if (!next) {
      deferCheck((active) => !!pop.value?.contains(active), true)
      return
    }
    if (pop.value?.contains(next)) return
    if (onField(next)) {
      if (tabbing) hide(false)
      return
    }
    hide(tabbing)
  }

  function onAnchorFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null
    if (!next) {
      deferCheck(inside, false)
      return
    }
    if (!inside(next)) hide(false)
  }

  let watched: HTMLElement | null = null
  let watchedAnchor: HTMLElement | null = null

  function unlisten(): void {
    document.removeEventListener('pointerdown', away, true)
    document.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', place)
    watched?.removeEventListener('focusout', onFocusOut)
    watched?.removeEventListener('keydown', onKeydown)
    watchedAnchor?.removeEventListener('focusout', onAnchorFocusOut)
    watched = null
    watchedAnchor = null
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
    if (!takeFocus) {
      watchedAnchor = anchor.value
      watchedAnchor?.addEventListener('focusout', onAnchorFocusOut)
    }
    await place()
    if (takeFocus) pop.value?.focus()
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
