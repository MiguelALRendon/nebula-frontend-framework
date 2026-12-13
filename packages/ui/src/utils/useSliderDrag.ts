import { onBeforeUnmount, type Ref } from 'vue'
import { positionToValue } from './slider'

export interface DragBounds {
  min: number
  max: number
  step: number
}
export interface DragHandlers {
  move: (value: number) => void
  end: () => void
}

export function useSliderDrag(lane: Ref<HTMLElement | null>, bounds: () => DragBounds, handlers: DragHandlers) {
  let capture: { element: Element; id: number } | null = null

  function valueAt(clientX: number): number | null {
    if (!lane.value) return null
    const { min, max, step } = bounds()
    return positionToValue(clientX, lane.value.getBoundingClientRect(), min, max, step)
  }

  function onMove(event: MouseEvent): void {
    if (event.buttons === 0) {
      onUp()
      return
    }
    const value = valueAt(event.clientX)
    if (value !== null) handlers.move(value)
  }

  function release(): void {
    if (!capture) return
    try {
      capture.element.releasePointerCapture?.(capture.id)
    } catch {
      capture = null
    }
    capture = null
  }

  function stop(): void {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    release()
  }

  function onUp(): void {
    stop()
    handlers.end()
  }

  function start(event?: PointerEvent): void {
    const element = event?.currentTarget
    if (element instanceof Element && typeof event?.pointerId === 'number') {
      try {
        element.setPointerCapture?.(event.pointerId)
        capture = { element, id: event.pointerId }
      } catch {
        capture = null
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  onBeforeUnmount(stop)
  return { valueAt, start, stop }
}
