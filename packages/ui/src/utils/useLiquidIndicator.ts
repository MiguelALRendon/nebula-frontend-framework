import { computed, nextTick, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { theme } from '../stores/theme'
import { useMedia } from './useMedia'

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

export function useReducedMotion() {
  const system = useMedia(REDUCED_QUERY)
  return computed(() => theme.motion === 'reduce' || (theme.motion !== 'full' && system.value))
}

export function useLiquidIndicator(container: Ref<HTMLElement | null>, activeSelector: () => string, measured?: () => void) {
  const box = ref({ left: 0, width: 0, ready: false })
  const reduced = useReducedMotion()
  let observer: ResizeObserver | undefined
  let alive = true

  function measure(): void {
    const root = container.value
    const target = root?.querySelector<HTMLElement>(activeSelector())
    if (!root || !target) {
      box.value = { ...box.value, ready: false }
      return
    }
    const from = root.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    box.value = { left: to.left - from.left + root.scrollLeft, width: to.width, ready: true }
    measured?.()
  }

  onMounted(async () => {
    observer = new ResizeObserver(measure)
    const root = container.value!
    observer.observe(root)
    if (root.lastElementChild) observer.observe(root.lastElementChild)
    await nextTick()
    measure()
    await document.fonts?.ready
    if (alive) measure()
  })
  onBeforeUnmount(() => {
    alive = false
    observer?.disconnect()
  })

  const style = computed(() => ({
    transform: `translateX(${box.value.left}px)`,
    width: `${box.value.width}px`,
    opacity: box.value.ready ? 1 : 0,
    ...(reduced.value ? { transition: 'none' } : {}),
  }))

  return { style, measure, reduced }
}
