import { onBeforeUnmount, onMounted, ref } from 'vue'

const DENSITY_ATTRIBUTE = 'data-density'

export function readTokenPx(name: string, fallback: number): number {
  if (typeof document === 'undefined') return fallback
  const size = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))
  return Number.isFinite(size) && size > 0 ? size : fallback
}

export function useTokenSize(name: string, fallback: number) {
  const size = ref(fallback)
  let observer: MutationObserver | undefined
  const sync = (): void => {
    size.value = readTokenPx(name, fallback)
  }
  onMounted(() => {
    sync()
    observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: [DENSITY_ATTRIBUTE] })
  })
  onBeforeUnmount(() => observer?.disconnect())
  return size
}
