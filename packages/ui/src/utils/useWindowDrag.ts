import { onBeforeUnmount, ref } from 'vue'
import { clamp } from './number'

const KEPT_VISIBLE = 48

const within = (value: number, low: number, high: number): number => Math.min(Math.max(value, Math.min(0, low)), Math.max(0, high))

export function useWindowDrag() {
  const offset = ref({ x: 0, y: 0 })
  let stop: (() => void) | undefined
  let handle: HTMLElement | undefined

  function keepReachable(): void {
    if (!handle?.isConnected) return
    const box = handle.getBoundingClientRect()
    const dx = clamp(0, KEPT_VISIBLE - box.right, window.innerWidth - KEPT_VISIBLE - box.left)
    const dy = clamp(0, -box.top, window.innerHeight - KEPT_VISIBLE - box.top)
    if (dx !== 0 || dy !== 0) offset.value = { x: offset.value.x + dx, y: offset.value.y + dy }
  }

  function drag(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest('button')) return
    stop?.()
    handle = event.currentTarget as HTMLElement
    window.addEventListener('resize', keepReachable)
    const box = handle.getBoundingClientRect()
    const origin = { ...offset.value }
    const start = { x: event.clientX, y: event.clientY }
    const move = (next: PointerEvent): void => {
      const dx = within(next.clientX - start.x, KEPT_VISIBLE - box.right, window.innerWidth - KEPT_VISIBLE - box.left)
      const dy = within(next.clientY - start.y, -box.top, window.innerHeight - KEPT_VISIBLE - box.top)
      offset.value = { x: origin.x + dx, y: origin.y + dy }
    }
    stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop!)
      window.removeEventListener('pointercancel', stop!)
      stop = undefined
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }

  const reset = (): void => {
    offset.value = { x: 0, y: 0 }
    handle = undefined
  }

  onBeforeUnmount(() => {
    stop?.()
    window.removeEventListener('resize', keepReachable)
  })
  return { offset, drag, reset }
}
