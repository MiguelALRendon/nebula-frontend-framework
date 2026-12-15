import { onBeforeUnmount, ref } from 'vue'
import { clamp } from './number'
import { POINT_MARGIN } from './popoverLayer'
import { useDrag, type Bounds, type LimitsOf, type Point } from './useDrag'
import type { WindowPlace } from './windowMenu'

const KEPT_VISIBLE = 48

const viewport = (): Bounds => ({ w: window.innerWidth, h: window.innerHeight })

const reachable: LimitsOf = (box, origin, bounds) => ({
  x: [origin.x + KEPT_VISIBLE - box.right, origin.x + bounds.w - KEPT_VISIBLE - box.left],
  y: [origin.y - box.top, origin.y + bounds.h - KEPT_VISIBLE - box.top],
})

const fromOrigin: LimitsOf = (box, origin, bounds) => {
  const { x, y } = reachable(box, origin, bounds)
  return { x: [Math.min(origin.x, x[0]), Math.max(origin.x, x[1])], y: [Math.min(origin.y, y[0]), Math.max(origin.y, y[1])] }
}

export function useWindowDrag() {
  const offset = ref<Point>({ x: 0, y: 0 })
  const bounds = ref(viewport())
  let handle: HTMLElement | undefined
  const { start } = useDrag(ref(null), offset, bounds, fromOrigin)

  function keepReachable(): void {
    if (!handle?.isConnected) return
    const limits = reachable(handle.getBoundingClientRect(), offset.value, viewport())
    const next = { x: clamp(offset.value.x, ...limits.x), y: clamp(offset.value.y, ...limits.y) }
    if (next.x !== offset.value.x || next.y !== offset.value.y) offset.value = next
  }

  function drag(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest('button')) return
    handle = event.currentTarget as HTMLElement
    bounds.value = viewport()
    window.addEventListener('resize', keepReachable)
    start(event)
  }

  function place(where: WindowPlace, panel: HTMLElement): void {
    const box = panel.getBoundingClientRect()
    const home = box.left - offset.value.x
    const x = { left: POINT_MARGIN - home, center: 0, right: window.innerWidth - POINT_MARGIN - box.width - home }[where]
    offset.value = { x, y: offset.value.y }
  }

  const reset = (): void => {
    offset.value = { x: 0, y: 0 }
    handle = undefined
  }

  onBeforeUnmount(() => window.removeEventListener('resize', keepReachable))
  return { offset, drag, reset, place }
}
