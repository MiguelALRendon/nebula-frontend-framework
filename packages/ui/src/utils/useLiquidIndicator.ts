import { computed, nextTick, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { useReducedMotion } from './useReducedMotion'

export function useLiquidIndicator(container: Ref<HTMLElement | null>, activeSelector: () => string) {
  const box = ref({ left: 0, width: 0, ready: false })
  const reduced = useReducedMotion()
  let observer: ResizeObserver | undefined
  let alive = true

  function reveal(root: HTMLElement, from: DOMRect, to: DOMRect): void {
    const left = to.left < from.left ? to.left - from.left : Math.max(0, to.right - from.right)
    if (left) root.scrollBy({ left, behavior: reduced.value ? 'auto' : 'smooth' })
  }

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
    reveal(root, from, to)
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

  return { style, measure }
}
