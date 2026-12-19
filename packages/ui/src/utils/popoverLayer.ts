import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'
import { useLayer } from './layers'
import { clamp } from './number'

export interface Placement {
  x: number
  y: number
  width: number
  maxHeight: number
  flip: boolean
  tight?: boolean
}
export interface AnchorBox {
  left: number
  right?: number
  top: number
  bottom: number
}
export interface Viewport {
  width: number
  height: number
}
export interface LayerOptions {
  takeFocus?: boolean
  field?: Ref<HTMLElement | null>
  alignRight?: boolean
  underModals?: boolean
}

const GAP = 8
const MAX_WIDTH = 332
const MIN_LIST_HEIGHT = 68
export const MAX_LIST_HEIGHT = 280
const TIGHT_LIST_HEIGHT = 60
export const POINT_MARGIN = 12
export const ANCHOR_GAP = 4

const clampX = (left: number, width: number, viewport: Viewport): number => clamp(left, GAP, viewport.width - width - GAP)

export function placeBeside(anchor: AnchorBox, popHeight: number, viewport: Viewport, preferredWidth = MAX_WIDTH, alignRight = false): Placement {
  const width = Math.min(preferredWidth, viewport.width - 2 * GAP)
  const roomBelow = viewport.height - anchor.bottom
  const roomAbove = anchor.top
  const spaceBelow = roomBelow - 2 * GAP
  const spaceAbove = roomAbove - 2 * GAP
  const tight = Math.max(spaceBelow, spaceAbove) < MIN_LIST_HEIGHT
  const gap = tight ? 0 : GAP
  const flip = tight ? roomAbove > roomBelow : popHeight > spaceBelow && spaceAbove > spaceBelow
  const room = tight ? Math.max(TIGHT_LIST_HEIGHT, flip ? roomAbove : roomBelow) : Math.max(MIN_LIST_HEIGHT, flip ? spaceAbove : spaceBelow)
  const maxHeight = Math.min(room, viewport.height - 2 * GAP)
  const height = Math.min(popHeight, maxHeight)
  const y = flip ? anchor.top - gap - height : anchor.bottom + gap
  const left = alignRight ? (anchor.right ?? anchor.left) - width : anchor.left
  return { x: clampX(left, width, viewport), y: clamp(y, gap, viewport.height - gap - height), width, maxHeight, flip, tight }
}

function clearOfAnchor(below: number, anchorTop: number, height: number, viewportHeight: number): { y: number; maxHeight: number } {
  const roomBelow = viewportHeight - POINT_MARGIN - below
  const roomAbove = anchorTop - ANCHOR_GAP - POINT_MARGIN
  const flip = height > roomBelow && roomAbove > roomBelow
  const maxHeight = Math.max(TIGHT_LIST_HEIGHT, flip ? roomAbove : roomBelow)
  return { y: flip ? anchorTop - ANCHOR_GAP - Math.min(height, maxHeight) : below, maxHeight }
}

export function placeAtPoint(
  point: { x: number; y: number; anchorTop?: number },
  size: { width: number; height: number },
  viewport: Viewport,
  alignRight = false,
): { x: number; y: number; maxHeight?: number } {
  const x = clamp(alignRight ? point.x - size.width : point.x, POINT_MARGIN, viewport.width - size.width - POINT_MARGIN)
  if (point.anchorTop !== undefined) return { x, ...clearOfAnchor(point.y, point.anchorTop, size.height, viewport.height) }
  const overflows = point.y + size.height > viewport.height - POINT_MARGIN
  const y = overflows ? clamp(point.y - size.height, POINT_MARGIN, viewport.height - size.height - POINT_MARGIN) : point.y
  return { x, y }
}

export function outsidePress(inside: (node: Node) => boolean, dismiss: () => void): { listen: () => void; unlisten: () => void } {
  const away = (event: Event): void => {
    if (!inside(event.target as Node)) dismiss()
  }
  return {
    listen: () => document.addEventListener('pointerdown', away, true),
    unlisten: () => document.removeEventListener('pointerdown', away, true),
  }
}

export function usePopoverLayer(
  anchor: Ref<HTMLElement | null>,
  pop: Ref<HTMLElement | null>,
  preferredWidth: number | (() => number) = MAX_WIDTH,
  options: LayerOptions = {},
) {
  const takeFocus = options.takeFocus ?? true
  const open = ref(false)
  const stacked = useLayer(open, { restoreFocus: false, onEscape: () => hide() })
  const widthOf = (): number => (typeof preferredWidth === 'function' ? preferredWidth() : preferredWidth)
  const placement = ref<Placement>({ x: 0, y: 0, width: widthOf(), maxHeight: 0, flip: false })

  function makeRoom(element: HTMLElement, viewportHeight: number): void {
    const box = element.getBoundingClientRect()
    const cramped = Math.max(box.top, viewportHeight - box.bottom) < TIGHT_LIST_HEIGHT
    if (cramped && box.bottom - box.top + TIGHT_LIST_HEIGHT <= viewportHeight) element.scrollIntoView?.({ block: 'start' })
  }

  async function place(): Promise<void> {
    const viewport = { width: window.innerWidth, height: window.innerHeight }
    const scrolled = pop.value?.scrollTop
    placement.value = { ...placement.value, width: Math.min(widthOf(), viewport.width - 2 * GAP), maxHeight: viewport.height - 2 * GAP }
    await nextTick()
    if (!pop.value || !anchor.value) return
    makeRoom(anchor.value, viewport.height)
    placement.value = placeBeside(anchor.value.getBoundingClientRect(), pop.value.offsetHeight, viewport, widthOf(), options.alignRight)
    if (!scrolled) return
    await nextTick()
    if (pop.value) pop.value.scrollTop = scrolled
  }

  const onField = (node: Node): boolean => !!anchor.value?.contains(node) || !!options.field?.value?.contains(node)
  function covered(node: Node): boolean {
    if (!options.underModals) return false
    const modal = (node as Element).closest?.('[data-modal-layer]')
    return !!modal && !modal.contains(anchor.value)
  }
  const held = (node: Node): boolean => !!pop.value?.contains(node) || covered(node)
  const inside = (node: Node): boolean => held(node) || onField(node)

  const press = outsidePress(inside, () => hide(false))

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
      deferCheck(held, true)
      return
    }
    if (held(next)) return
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
  let growth: ResizeObserver | undefined
  let watchedAnchor: HTMLElement | null = null

  function unlisten(): void {
    press.unlisten()
    document.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', place)
    watched?.removeEventListener('focusout', onFocusOut)
    watched?.removeEventListener('keydown', onKeydown)
    watchedAnchor?.removeEventListener('focusout', onAnchorFocusOut)
    growth?.disconnect()
    watched = null
    watchedAnchor = null
    tabbing = false
    clearTimeout(lostFocus)
  }

  async function show(): Promise<void> {
    if (open.value) return
    open.value = true
    press.listen()
    document.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', place)
    await nextTick()
    watched = pop.value
    watched?.addEventListener('focusout', onFocusOut)
    watched?.addEventListener('keydown', onKeydown)
    growth = new ResizeObserver(() => placement.value.flip && void place())
    if (watched) growth.observe(watched)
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
  return { open, placement, show, hide, place, zIndex: stacked.zIndex }
}
