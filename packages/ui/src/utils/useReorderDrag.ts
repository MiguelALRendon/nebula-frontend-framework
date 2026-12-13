import { onBeforeUnmount, ref } from 'vue'

const CANCEL_PX = 48
const EDGE_PX = 48
const SCROLL_STEP_PX = 12

function scrollerOf(element: HTMLElement | null): HTMLElement {
  while (element && !(element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY))) element = element.parentElement
  return element ?? document.documentElement
}

function viewOf(scroller: HTMLElement) {
  if (scroller !== document.documentElement) return scroller.getBoundingClientRect()
  return { top: 0, bottom: window.innerHeight }
}

export function useReorderDrag(rows: () => Element[], drop: (key: string, index: number) => void) {
  const dragging = ref<string | null>(null)
  const over = ref<number | null>(null)

  let scroller = document.documentElement
  let pointer = { x: 0, y: 0 }
  let frame = 0

  const boxes = () => rows().map((row) => row.getBoundingClientRect())

  function indexAt({ x, y }: typeof pointer): number | null {
    const list = boxes()
    if (!list.length) return null
    const view = viewOf(scroller)
    const top = Math.max(list[0].top, view.top)
    const bottom = Math.min(list[list.length - 1].bottom, view.bottom)
    if (y < top - CANCEL_PX || y > bottom + CANCEL_PX || x < list[0].left - CANCEL_PX || x > list[0].right + CANCEL_PX) return null
    const found = list.findIndex((box) => y < box.bottom)
    return found === -1 ? list.length - 1 : found
  }

  function autoscroll(): void {
    frame = requestAnimationFrame(autoscroll)
    const list = boxes()
    const view = viewOf(scroller)
    const down = pointer.y > view.bottom - EDGE_PX && list[list.length - 1].bottom > view.bottom
    const up = pointer.y < view.top + EDGE_PX && list[0].top < view.top
    if (over.value === null || (!down && !up)) return
    scroller.scrollTop += down ? SCROLL_STEP_PX : -SCROLL_STEP_PX
    over.value = indexAt(pointer)
  }

  function cancel(): void {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', cancel)
    window.removeEventListener('keydown', onKey, true)
    cancelAnimationFrame(frame)
    frame = 0
    dragging.value = null
    over.value = null
  }

  function onMove(event: PointerEvent): void {
    if (event.buttons === 0) {
      cancel()
      return
    }
    pointer = { x: event.clientX, y: event.clientY }
    over.value = indexAt(pointer)
    if (!frame) frame = requestAnimationFrame(autoscroll)
  }

  function onUp(): void {
    const key = dragging.value
    const index = over.value
    cancel()
    if (key !== null && index !== null) drop(key, index)
  }

  function onKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    cancel()
  }

  function start(event: PointerEvent, key: string): void {
    if (event.button !== 0) return
    event.preventDefault()
    cancel()
    scroller = scrollerOf((event.currentTarget as HTMLElement).parentElement)
    dragging.value = key
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', onKey, true)
  }

  onBeforeUnmount(cancel)
  return { dragging, over, start, cancel }
}
