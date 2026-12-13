import { computed } from 'vue'
import { theme } from '../stores/theme'
import { useMedia } from './useMedia'

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

export function useReducedMotion() {
  const system = useMedia(REDUCED_QUERY)
  return computed(() => theme.motion === 'reduce' || (theme.motion !== 'full' && system.value))
}
