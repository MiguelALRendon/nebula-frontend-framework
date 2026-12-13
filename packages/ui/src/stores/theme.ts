import { effectScope, reactive, watch, type EffectScope } from 'vue'

export type ThemeMode = 'light' | 'dark'
export type MotionMode = 'system' | 'full' | 'reduce'
export interface ThemeOptions {
  storageKey?: string
  mode?: ThemeMode
  hue?: number
  motion?: MotionMode
}

const DEFAULT_HUE = 158
const TRANSITION_MS = 650
const MODES: ThemeMode[] = ['light', 'dark']
const MOTIONS: MotionMode[] = ['system', 'full', 'reduce']

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn()
  } catch {
    return fallback
  }
}
const oneOf = <T extends string>(allowed: T[], value: unknown): T | undefined => allowed.find((item) => item === value)
const asHue = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined
  const hue = Number(value)
  return Number.isFinite(hue) && hue >= 0 && hue <= 360 ? hue : undefined
}

export function createThemeStore(target: () => HTMLElement = () => document.documentElement) {
  const theme = reactive({ mode: 'light' as ThemeMode, hue: DEFAULT_HUE, motion: 'system' as MotionMode })
  let watchers: EffectScope | undefined

  function applyTheme(animated = true) {
    const root = target()
    if (animated) {
      root.classList.add('theme-anim')
      window.setTimeout(() => root.classList.remove('theme-anim'), TRANSITION_MS)
    }
    root.dataset.theme = theme.mode
    root.dataset.motion = theme.motion
    root.style.setProperty('--hue', String(theme.hue))
  }

  function toggleTheme() {
    theme.mode = theme.mode === 'dark' ? 'light' : 'dark'
  }

  function stopTheme() {
    watchers?.stop()
    watchers = undefined
  }

  function initTheme(opts: ThemeOptions = {}) {
    const key = opts.storageKey ?? 'nebula'
    const get = (name: string) => safe(() => localStorage.getItem(`${key}-${name}`), null)
    const save = (name: string, value: string) => safe(() => localStorage.setItem(`${key}-${name}`, value), undefined)
    const prefersDark = safe(() => matchMedia('(prefers-color-scheme: dark)').matches, false)
    theme.mode = oneOf(MODES, get('theme')) ?? opts.mode ?? (prefersDark ? 'dark' : 'light')
    theme.hue = asHue(get('hue')) ?? asHue(opts.hue) ?? DEFAULT_HUE
    theme.motion = oneOf(MOTIONS, get('motion')) ?? opts.motion ?? 'system'
    applyTheme(false)
    stopTheme()
    watchers = effectScope(true)
    watchers.run(() => {
      watch(
        () => theme.mode,
        (value) => {
          applyTheme()
          save('theme', value)
        },
      )
      watch(
        () => theme.hue,
        (value) => {
          applyTheme(false)
          save('hue', String(value))
        },
      )
      watch(
        () => theme.motion,
        (value) => {
          applyTheme(false)
          save('motion', value)
        },
      )
    })
  }

  return { theme, applyTheme, toggleTheme, initTheme, stopTheme }
}

export const { theme, applyTheme, toggleTheme, initTheme } = createThemeStore()
