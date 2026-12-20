import { onBeforeUnmount, ref } from 'vue'

const START_DISTANCE_PX = 6
const EDGE_PX = 48
const SCROLL_PX_PER_MS = 0.72
const MAX_FRAME_MS = 250

function sidewaysScroller(element: HTMLElement | null): HTMLElement | null {
  while (element && !(element.scrollWidth > element.clientWidth && /auto|scroll/.test(getComputedStyle(element).overflowX))) element = element.parentElement
  return element
}

export function useBoardDrag(drop: (item: string, column: string) => void) {
  const dragging = ref<string | null>(null)
  const over = ref<string | null>(null)
  let stop: (() => void) | undefined

  const columnAt = (x: number, y: number): string | null => document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-column]')?.dataset.column ?? null

  function start(event: PointerEvent, item: string): void {
    const target = event.target as HTMLElement
    const byHandle = !!target.closest('[data-drag-handle]')
    if (event.button !== 0 || (!byHandle && (event.pointerType !== 'mouse' || target.closest('button')))) return
    stop?.()
    const origin = { x: event.clientX, y: event.clientY }
    const pointer = { ...origin }
    const board = sidewaysScroller(target)
    let frame = 0
    let last = performance.now()

    const autoscroll = (): void => {
      frame = requestAnimationFrame(autoscroll)
      const now = performance.now()
      const elapsed = Math.min(now - last, MAX_FRAME_MS)
      last = now
      if (!board) return
      const box = board.getBoundingClientRect()
      const direction = pointer.x > box.right - EDGE_PX ? 1 : pointer.x < box.left + EDGE_PX ? -1 : 0
      if (direction === 0) return
      board.scrollLeft += direction * SCROLL_PX_PER_MS * elapsed
      over.value = columnAt(pointer.x, pointer.y)
    }
    const move = (next: PointerEvent): void => {
      pointer.x = next.clientX
      pointer.y = next.clientY
      if (!dragging.value) {
        if (Math.hypot(next.clientX - origin.x, next.clientY - origin.y) < START_DISTANCE_PX) return
        if (board) board.style.scrollSnapType = 'none'
        autoscroll()
      }
      dragging.value = item
      over.value = columnAt(next.clientX, next.clientY)
    }
    const end = (next: PointerEvent): void => {
      const column = next.type === 'pointerup' && dragging.value ? columnAt(next.clientX, next.clientY) : null
      stop?.()
      if (column) drop(item, column)
    }
    stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      cancelAnimationFrame(frame)
      board?.style.removeProperty('scroll-snap-type')
      dragging.value = over.value = null
      stop = undefined
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  onBeforeUnmount(() => stop?.())
  return { dragging, over, start }
}
