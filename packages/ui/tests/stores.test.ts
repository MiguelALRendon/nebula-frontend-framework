import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { notify, dismiss, toasts, createToastsStore } from '../src/stores/toasts'
import { createNotificationsStore, notifications, resetNotifications } from '../src/stores/notifications'
import { openMenu, closeMenu, menu, createMenuStore } from '../src/stores/menu'
import { theme, toggleTheme, applyTheme, createThemeStore } from '../src/stores/theme'

describe('notify', () => {
  beforeEach(() => {
    toasts.splice(0)
  })

  it('agrega una notificación con el icono del tono', () => {
    notify('success', 'Guardado', 'Todo bien')
    expect(toasts).toHaveLength(1)
    expect(toasts[0]).toMatchObject({ tone: 'success', title: 'Guardado', icon: 'success' })
  })

  it('conserva como máximo cuatro notificaciones', () => {
    for (let i = 0; i < 6; i++) notify('info', `n${i}`)
    expect(toasts).toHaveLength(4)
    expect(toasts[0].title).toBe('n2')
  })

  it('dismiss elimina solo la notificación indicada', () => {
    notify('info', 'a')
    notify('error', 'b')
    dismiss(toasts[0].id)
    expect(toasts.map((t) => t.title)).toEqual(['b'])
  })
})

describe('menú de vidrio', () => {
  it('abre en el punto indicado y cierra', () => {
    openMenu([{ label: 'Editar' }], 120, 80, { title: 'Fila', align: 'right' })
    expect(menu).toMatchObject({ open: true, x: 120, y: 80, title: 'Fila', align: 'right' })
    closeMenu()
    expect(menu.open).toBe(false)
  })
})

describe('tema', () => {
  it('alterna entre claro y oscuro y lo refleja en el documento', () => {
    theme.mode = 'light'
    toggleTheme()
    applyTheme(false)
    expect(theme.mode).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    toggleTheme()
    expect(theme.mode).toBe('light')
  })

  it('aplica el matiz como variable CSS', () => {
    theme.hue = 214
    applyTheme(false)
    expect(document.documentElement.style.getPropertyValue('--hue')).toBe('214')
  })
})

describe('fábricas de servicios', () => {
  it('cada almacén de notificaciones es independiente', () => {
    const first = createToastsStore()
    const second = createToastsStore()
    first.notify('info', 'solo en el primero')
    expect([first.toasts.length, second.toasts.length]).toEqual([1, 0])
    first.dismiss(first.toasts[0].id)
    expect(first.toasts).toHaveLength(0)
  })

  it('cada menú es independiente', () => {
    const first = createMenuStore()
    const second = createMenuStore()
    first.openMenu([{ label: 'Editar' }], 1, 2)
    expect([first.menu.open, second.menu.open]).toEqual([true, false])
    first.closeMenu()
    expect(first.menu.open).toBe(false)
  })

  it('un tema propio escribe solo en su raíz', () => {
    const root = document.createElement('div')
    const local = createThemeStore(() => root)
    local.toggleTheme()
    local.applyTheme(false)
    expect([root.dataset.theme, local.theme.mode]).toEqual(['dark', 'dark'])
    expect(root.style.getPropertyValue('--hue')).toBe('158')
  })

  it.each([
    [{ theme: 'morado', hue: '999', motion: 'turbo' }, {}, { mode: 'light', hue: 158, motion: 'system' }],
    [
      { theme: '', hue: 'abc', motion: '' },
      { mode: 'dark', hue: 0, motion: 'reduce' },
      { mode: 'dark', hue: 0, motion: 'reduce' },
    ],
    [{ theme: 'dark', hue: '0', motion: 'full' }, { hue: 200 }, { mode: 'dark', hue: 0, motion: 'full' }],
    [{}, { hue: -1 }, { mode: 'light', hue: 158, motion: 'system' }],
  ] as const)('initTheme valida lo guardado %j con opciones %j', (saved, options, expected) => {
    localStorage.clear()
    for (const [name, value] of Object.entries(saved)) localStorage.setItem(`v-${name}`, value)
    const local = createThemeStore(() => document.createElement('div'))
    local.initTheme({ storageKey: 'v', ...options })
    expect(local.theme).toMatchObject(expected)
    localStorage.clear()
  })

  it('iniciar dos veces no duplica la persistencia', async () => {
    const local = createThemeStore(() => document.createElement('div'))
    local.initTheme({ storageKey: 'uno' })
    local.initTheme({ storageKey: 'dos' })
    localStorage.clear()
    local.theme.hue = 90
    await nextTick()
    expect(localStorage.getItem('dos-hue')).toBe('90')
    expect(localStorage.getItem('uno-hue')).toBeNull()
    localStorage.clear()
  })

  it('stopTheme deja de reflejar y guardar los cambios', async () => {
    const root = document.createElement('div')
    const local = createThemeStore(() => root)
    local.initTheme({ storageKey: 'alto', mode: 'light' })
    local.stopTheme()
    local.stopTheme()
    localStorage.clear()
    local.theme.mode = 'dark'
    local.theme.hue = 40
    await nextTick()
    expect(root.dataset.theme).toBe('light')
    expect(localStorage.getItem('alto-hue')).toBeNull()
  })
})

describe('notify y el historial', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    toasts.splice(0)
    resetNotifications()
  })
  afterEach(() => vi.useRealTimers())

  it('registra el aviso y lo conserva al descartar o expirar el toast, cancelando su temporizador', () => {
    notify('info', 'a mano')
    notify('error', 'expira', 'detalle')
    dismiss(toasts[0].id)
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(5199)
    expect(toasts).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toasts).toHaveLength(0)
    expect(notifications.map((item) => [item.tone, item.title, item.text])).toEqual([
      ['error', 'expira', 'detalle'],
      ['info', 'a mano', undefined],
    ])
  })

  it('history: false no registra el aviso', () => {
    notify('info', 'silencioso', undefined, 1000, { history: false })
    expect([toasts.length, notifications.length]).toEqual([1, 0])
  })

  it('el desplazado por el máximo cancela su temporizador y sigue en el historial', () => {
    for (let index = 0; index < 6; index += 1) notify('info', `n${index}`)
    expect([toasts.length, vi.getTimerCount(), notifications.length]).toEqual([4, 4, 6])
  })

  it('una instancia propia escribe en el historial que se le entrega', () => {
    const history = createNotificationsStore()
    createToastsStore(history).notify('info', 'aparte')
    expect([history.notifications.length, notifications.length]).toEqual([1, 0])
  })
})
