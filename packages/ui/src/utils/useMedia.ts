import { onBeforeUnmount, ref } from 'vue'
/** Puntos de quiebre calibrados en DEMO-NOTES.md: móvil ≤ 720, tableta ≤ 1100. */
export const BP = { mobile: '(max-width: 720px)', tablet: '(max-width: 1100px)' }
export function useMedia(q: string) {
  const m = window.matchMedia(q), v = ref(m.matches)
  const f = () => (v.value = m.matches)
  m.addEventListener('change', f)
  onBeforeUnmount(() => m.removeEventListener('change', f))
  return v
}
