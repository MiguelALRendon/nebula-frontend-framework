import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { BP, useMedia } from './useMedia'

export type PanelSize = 'full' | 'popup'

const NARROW_PX = 480

export function usePanelSize(root: Ref<HTMLElement | null>) {
  const mobile = useMedia(BP.mobile)
  const width = ref(Number.POSITIVE_INFINITY)
  let observer: ResizeObserver | undefined
  let frame = 0

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => (width.value = next))
    })
    observer.observe(root.value!)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
  })

  return computed<PanelSize | null>(() => {
    if (mobile.value) return 'full'
    return width.value < NARROW_PX ? 'popup' : null
  })
}
