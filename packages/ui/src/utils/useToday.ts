import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { toIso } from './date/iso'

const MIDNIGHT_MARGIN_MS = 50

export function useToday(): Ref<string> {
  const today = ref(toIso(new Date()))
  let timer: ReturnType<typeof setTimeout> | undefined

  function sync(): void {
    clearTimeout(timer)
    const now = new Date()
    today.value = toIso(now)
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    timer = setTimeout(sync, next.getTime() - now.getTime() + MIDNIGHT_MARGIN_MS)
  }

  onMounted(() => {
    sync()
    document.addEventListener('visibilitychange', sync)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', sync)
  })
  return today
}
