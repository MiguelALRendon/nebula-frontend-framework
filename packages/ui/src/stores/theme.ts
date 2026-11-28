import { reactive, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'
export type MotionMode = 'system' | 'full' | 'reduce'

const safe = <T>(fn: () => T, fallback: T): T => { try { return fn() } catch { return fallback } }
let key = 'nebula'

/** Estado global del tema: modo, color principal (matiz) y movimiento. */
export const theme = reactive({
  mode: 'light' as ThemeMode,
  hue: 158,
  motion: 'system' as MotionMode,
})

export function applyTheme(animated = true) {
  const root = document.documentElement
  if (animated) {
    root.classList.add('theme-anim')
    window.setTimeout(() => root.classList.remove('theme-anim'), 650)
  }
  root.dataset.theme = theme.mode
  root.dataset.motion = theme.motion
  root.style.setProperty('--hue', String(theme.hue))
}

export function toggleTheme() { theme.mode = theme.mode === 'dark' ? 'light' : 'dark' }

export interface ThemeOptions { storageKey?: string; mode?: ThemeMode; hue?: number; motion?: MotionMode }

/** Inicializa el tema (preferencias guardadas > opciones > preferencia del sistema) y lo mantiene sincronizado. */
export function initTheme(opts: ThemeOptions = {}) {
  key = opts.storageKey ?? 'nebula'
  const get = (k: string) => safe(() => localStorage.getItem(`${key}-${k}`), null)
  theme.mode = (get('theme') as ThemeMode) || opts.mode || (safe(() => matchMedia('(prefers-color-scheme: dark)').matches, false) ? 'dark' : 'light')
  theme.hue = Number(get('hue')) || opts.hue || 158
  theme.motion = (get('motion') as MotionMode) || opts.motion || 'system'
  applyTheme(false)
  const save = (k: string, v: string) => safe(() => localStorage.setItem(`${key}-${k}`, v), undefined)
  watch(() => theme.mode, (v) => { applyTheme(); save('theme', v) })
  watch(() => theme.hue, (v) => { applyTheme(false); save('hue', String(v)) })
  watch(() => theme.motion, (v) => { applyTheme(false); save('motion', v) })
}
