import { ref, watch } from 'vue'
import { CHART_MARGIN } from './chartScale'
import { useRovingMarks } from './useRovingMarks'

interface CursorOptions {
  count: () => number
  width: () => number
  zone: () => number
  onChange: (index: number | null) => void
}

export function useChartCursor({ count, width, zone, onChange }: CursorOptions) {
  const roving = useRovingMarks(() => Array.from({ length: count() }, (_, index) => `c${index}`))
  const cursor = ref<number | null>(null)
  const pinned = ref<number | null>(null)
  const plot = ref<SVGSVGElement | null>(null)

  function indexFromPointer(event: PointerEvent): number | null {
    const box = plot.value?.getBoundingClientRect()
    if (!box || box.width <= 0 || count() === 0) return null
    const x = ((event.clientX - box.left) / box.width) * width()
    return Math.min(count() - 1, Math.max(0, Math.floor((x - CHART_MARGIN.left) / zone())))
  }

  const onMove = (event: PointerEvent) => (cursor.value = indexFromPointer(event) ?? cursor.value)
  const onLeave = () => (cursor.value = pinned.value)
  const toggle = (index: number) => {
    pinned.value = pinned.value === index ? null : index
    cursor.value = pinned.value
  }
  const clear = () => {
    pinned.value = null
    cursor.value = null
  }
  const onKey = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle(index)
    } else if (event.key === 'Escape') clear()
    else roving.onKeydown(event)
  }
  const onFocus = (index: number) => {
    roving.onFocus(`c${index}`)
    cursor.value = index
  }

  watch(cursor, onChange)
  watch(count, clear)

  return { roving, cursor, pinned, plot, onMove, onLeave, toggle, onKey, onFocus }
}
