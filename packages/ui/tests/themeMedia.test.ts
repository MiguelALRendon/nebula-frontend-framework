import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.classList.remove('theme-anim')
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('theme', () => {
  it('sin preferencias guardadas usa las opciones y aplica sin animar', async () => {
    const { theme, initTheme } = await import('../src/stores/theme')
    initTheme({ mode: 'dark', hue: 200, motion: 'reduce', storageKey: 'app' })
    expect(theme).toMatchObject({ mode: 'dark', hue: 200, motion: 'reduce' })
    expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', motion: 'reduce' })
    expect(document.documentElement.style.getPropertyValue('--hue')).toBe('200')
    expect(document.documentElement.classList.contains('theme-anim')).toBe(false)
  })

  it('las preferencias guardadas prevalecen y los cambios se guardan con la clave propia', async () => {
    localStorage.setItem('app-theme', 'dark')
    localStorage.setItem('app-hue', '30')
    localStorage.setItem('app-motion', 'full')
    const { theme, initTheme, toggleTheme } = await import('../src/stores/theme')
    initTheme({ storageKey: 'app', mode: 'light', hue: 99 })
    expect(theme).toMatchObject({ mode: 'dark', hue: 30, motion: 'full' })
    vi.useFakeTimers()
    toggleTheme()
    await nextTick()
    expect(localStorage.getItem('app-theme')).toBe('light')
    expect(document.documentElement.classList.contains('theme-anim')).toBe(true)
    vi.advanceTimersByTime(650)
    expect(document.documentElement.classList.contains('theme-anim')).toBe(false)
    toggleTheme()
    await nextTick()
    expect(theme.mode).toBe('dark')
    theme.hue = 120
    theme.motion = 'reduce'
    await nextTick()
    expect(localStorage.getItem('app-hue')).toBe('120')
    expect(localStorage.getItem('app-motion')).toBe('reduce')
    expect(document.documentElement.style.getPropertyValue('--hue')).toBe('120')
  })

  it('sin nada usa el sistema, el matiz 158, movimiento del sistema y la clave nebula', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    const { theme, initTheme } = await import('../src/stores/theme')
    initTheme()
    expect(theme).toMatchObject({ mode: 'dark', hue: 158, motion: 'system' })
    theme.motion = 'full'
    await nextTick()
    expect(localStorage.getItem('nebula-motion')).toBe('full')
  })

  it('si el almacenamiento falla no se rompe y el sistema claro da tema claro', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(window, 'matchMedia').mockImplementation(() => {
      throw new Error('sin media')
    })
    const { theme, initTheme } = await import('../src/stores/theme')
    expect(() => initTheme()).not.toThrow()
    expect(theme.mode).toBe('light')
    theme.mode = 'dark'
    await nextTick()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('useMedia', () => {
  it('sigue los cambios de la consulta y deja de escuchar al desmontar', async () => {
    let listener: (() => void) | undefined
    const query = {
      matches: false,
      addEventListener: vi.fn((_: string, fn: () => void) => {
        listener = fn
      }),
      removeEventListener: vi.fn(),
    }
    vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList)
    const { useMedia, BP } = await import('../src/utils/useMedia')
    expect(BP).toEqual({ mobile: '(max-width: 720px)', tablet: '(max-width: 1100px)' })
    let value: { value: boolean } | undefined
    const w = mount(
      defineComponent({
        setup: () => {
          value = useMedia(BP.mobile)
          return () => h('i')
        },
      }),
    )
    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 720px)')
    expect(value!.value).toBe(false)
    query.matches = true
    listener!()
    expect(value!.value).toBe(true)
    w.unmount()
    expect(query.removeEventListener).toHaveBeenCalledWith('change', listener)
  })
})
