import { beforeEach, describe, expect, it } from 'vitest'
import { notify, dismiss, toasts } from '../src/stores/toasts'
import { openMenu, closeMenu, menu } from '../src/stores/menu'
import { theme, toggleTheme, applyTheme } from '../src/stores/theme'

describe('notify', () => {
  beforeEach(() => { toasts.splice(0) })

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
    notify('info', 'a'); notify('error', 'b')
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
