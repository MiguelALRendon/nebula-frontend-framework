import { onScopeDispose, ref, watch, type Ref } from 'vue'
import { clamp } from './number'
import { POINT_MARGIN } from './popoverLayer'

export type FloatingPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface FloatingOptions {
  placement: FloatingPlacement
  offset?: number
  onAnchorGone?: () => void
}

interface Size {
  width: number
  height: number
}

const OPPOSITE: Record<FloatingPlacement, FloatingPlacement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

function room(side: FloatingPlacement, anchor: DOMRect, viewport: Size): number {
  if (side === 'top') return anchor.top
  if (side === 'bottom') return viewport.height - anchor.bottom
  return side === 'left' ? anchor.left : viewport.width - anchor.right
}

function offscreen(anchor: DOMRect, viewport: Size): boolean {
  if (!anchor.width || !anchor.height) return false
  return anchor.bottom <= 0 || anchor.top >= viewport.height || anchor.right <= 0 || anchor.left >= viewport.width
}

function pointFor(side: FloatingPlacement, anchor: DOMRect, size: Size, gap: number): { x: number; y: number } {
  const centerX = anchor.left + (anchor.width - size.width) / 2
  const centerY = anchor.top + (anchor.height - size.height) / 2
  if (side === 'top') return { x: centerX, y: anchor.top - gap - size.height }
  if (side === 'bottom') return { x: centerX, y: anchor.bottom + gap }
  return { x: side === 'left' ? anchor.left - gap - size.width : anchor.right + gap, y: centerY }
}

export function useFloating(anchor: Ref<HTMLElement | null>, floating: Ref<HTMLElement | null>, opts: FloatingOptions) {
  const x = ref(0)
  const y = ref(0)
  const placement = ref(opts.placement)

  function update(): void {
    if (!anchor.value || !floating.value) return
    const box = anchor.value.getBoundingClientRect()
    const viewport = { width: window.innerWidth, height: window.innerHeight }
    if (offscreen(box, viewport)) opts.onAnchorGone?.()
    const size = { width: floating.value.offsetWidth, height: floating.value.offsetHeight }
    const gap = opts.offset ?? 0
    const preferred = opts.placement
    const needed = (preferred === 'top' || preferred === 'bottom' ? size.height : size.width) + gap
    const fits = room(preferred, box, viewport) - POINT_MARGIN >= needed
    const flips = !fits && room(OPPOSITE[preferred], box, viewport) > room(preferred, box, viewport)
    placement.value = flips ? OPPOSITE[preferred] : preferred
    const point = pointFor(placement.value, box, size, gap)
    x.value = clamp(point.x, POINT_MARGIN, Math.max(POINT_MARGIN, viewport.width - size.width - POINT_MARGIN))
    y.value = clamp(point.y, POINT_MARGIN, Math.max(POINT_MARGIN, viewport.height - size.height - POINT_MARGIN))
  }

  window.addEventListener('scroll', update, true)
  window.addEventListener('resize', update)
  watch([anchor, floating], update, { immediate: true, flush: 'post' })
  onScopeDispose(() => {
    window.removeEventListener('scroll', update, true)
    window.removeEventListener('resize', update)
  })
  return { x, y, placement, update }
}
