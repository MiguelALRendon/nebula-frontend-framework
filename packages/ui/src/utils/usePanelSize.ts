import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { BP, useMedia } from './useMedia'

export type PanelSize = 'full' | 'popup'

const NARROW_PX = 480

export function usePanelSize(root: Ref<HTMLElement | null>) {
  const mobile = useMedia(BP.mobile)
  const width = ref(Number.POSITIVE_INFINITY)
  let observer: ResizeObserver | undefined

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => (width.value = entry.contentRect.width))
    observer.observe(root.value!)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return computed<PanelSize | null>(() => {
    if (mobile.value) return 'full'
    return width.value < NARROW_PX ? 'popup' : null
  })
}
