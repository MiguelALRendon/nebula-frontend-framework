import { onScopeDispose, watch, type Ref } from 'vue'
import { clamp } from './number'

export interface Point {
  x: number
  y: number
}

export interface Bounds {
  w: number
  h: number
}

export interface DragLimits {
  x: [number, number]
  y: [number, number]
}

export type LimitsOf = (box: DOMRect, origin: Point, bounds: Bounds) => DragLimits

const contained: LimitsOf = (box, _origin, bounds) => ({
  x: [0, Math.max(0, bounds.w - box.width)],
  y: [0, Math.max(0, bounds.h - box.height)],
})

export function useDrag(
  handle: Ref<HTMLElement | null>,
  target: Ref<Point>,
  bounds: Ref<Bounds>,
  limitsOf: LimitsOf = contained,
  onRelease?: (velocity: Point | null) => void,
) {
  let stop: (() => void) | undefined

  function start(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest('button')) return
    stop?.()
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const origin = { ...target.value }
    const from = { x: event.clientX, y: event.clientY }
    const limits = limitsOf(box, origin, bounds.value)
    const sample = (next: PointerEvent) => ({ x: next.clientX, y: next.clientY, time: next.timeStamp })
    let last = sample(event)
    let previous = last
    const move = (next: PointerEvent): void => {
      previous = last
      last = sample(next)
      target.value = {
        x: clamp(origin.x + next.clientX - from.x, ...limits.x),
        y: clamp(origin.y + next.clientY - from.y, ...limits.y),
      }
    }
    const up = (next: PointerEvent): void => {
      const elapsed = Math.max(1, next.timeStamp - previous.time)
      stop!()
      onRelease?.({ x: (next.clientX - previous.x) / elapsed, y: (next.clientY - previous.y) / elapsed })
    }
    const cancel = (): void => {
      stop!()
      onRelease?.(null)
    }
    stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      stop = undefined
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
  }

  watch(
    handle,
    (element, previous) => {
      previous?.removeEventListener('pointerdown', start)
      element?.addEventListener('pointerdown', start)
    },
    { immediate: true },
  )

  onScopeDispose(() => {
    stop?.()
    handle.value?.removeEventListener('pointerdown', start)
  })
  return { start }
}
