import { reactive, watch } from 'vue'

export type DensityMode = 'comfortable' | 'compact'
export interface DensityOptions {
  storageKey?: string
  mode?: DensityMode
}

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn()
  } catch {
    return fallback
  }
}
const toMode = (value: unknown): DensityMode => (value === 'compact' ? 'compact' : 'comfortable')

export const density = reactive({ mode: 'comfortable' as DensityMode })

export function applyDensity() {
  if (typeof document === 'undefined') return
  density.mode = toMode(density.mode)
  document.documentElement.dataset.density = density.mode
}

export function initDensity(options: DensityOptions = {}) {
  const key = `${options.storageKey ?? 'nebula'}-density`
  const saved = safe(() => localStorage.getItem(key), null)
  density.mode = toMode(saved ?? options.mode)
  applyDensity()
  watch(
    () => density.mode,
    (value) => {
      const mode = toMode(value)
      density.mode = mode
      applyDensity()
      safe(() => localStorage.setItem(key, mode), undefined)
    },
  )
}
