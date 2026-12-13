import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import NebulaDropdown from '../src/components/NebulaDropdown.vue'
import { NebulaDropdown as exported } from '../src/index'
import { closeMenu, menu, menuStore } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'
import { menuHost, pressKey } from './support/menu-host'

let views: VueWrapper[] = []
beforeEach(() => {
  views = [menuHost()]
})
afterEach(() => {
  closeMenu()
  views.forEach((view) => view.unmount())
  setLocale('es')
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const action = vi.fn()
const items = [{ label: 'Duplicar', action }]

function render(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const view = mount(NebulaDropdown, { props: { items, label: 'Acciones', ...props }, slots, attachTo: document.body })
  views.push(view)
  return view
}
const button = (view: VueWrapper) => view.find('button')
const anchor = (view: VueWrapper) => {
  vi.spyOn(button(view).element, 'getBoundingClientRect').mockReturnValue({ left: 10, right: 90, top: 4, bottom: 40 } as DOMRect)
}

describe('NebulaDropdown', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaDropdown)
  })

  it('es un botón de menú cerrado con texto y chevron', () => {
    const view = render()
    expect(button(view).attributes('aria-haspopup')).toBe('menu')
    expect(button(view).attributes('aria-expanded')).toBe('false')
    expect(button(view).text()).toBe('Acciones')
    expect(button(view).classes()).toContain('v-bordered')
    expect(view.findAll('svg.n-icon')).toHaveLength(1)
  })

  it('admite slot e icono propios', () => {
    const view = render({ icon: 'copy', label: undefined }, { default: () => h('b', 'Propio') })
    expect(button(view).text()).toBe('Propio')
    expect(view.findAll('svg.n-icon')).toHaveLength(2)
  })

  it('sin texto es de solo icono con etiqueta del diccionario o del título', async () => {
    setLocale('en')
    const view = render({ label: undefined })
    expect(button(view).attributes('aria-label')).toBe('Open menu')
    expect(button(view).classes()).toContain('round')
    expect(view.findAll('svg.n-icon')).toHaveLength(1)
    await view.setProps({ title: 'Fila' })
    expect(button(view).attributes('aria-label')).toBe('Fila')
  })

  it.each([
    ['left', 10],
    ['right', 90],
  ])('abre anclado con align %s', async (align, x) => {
    const spy = vi.spyOn(menuStore, 'openMenu')
    const view = render({ align, title: 'Orden' })
    anchor(view)
    await button(view).trigger('click')
    expect(spy).toHaveBeenCalledWith(expect.any(Array), x, 44, { align, title: 'Orden', anchorTop: 4 })
    expect(button(view).attributes('aria-expanded')).toBe('true')
  })

  it('ArrowDown abre una sola vez y no la cierra', async () => {
    const spy = vi.spyOn(menuStore, 'openMenu')
    const view = render()
    await button(view).trigger('keydown', { key: 'ArrowDown' })
    await button(view).trigger('keydown', { key: 'ArrowDown' })
    expect(spy).toHaveBeenCalledTimes(1)
    expect(menu.open).toBe(true)
  })

  it('Escape y elegir devuelven el foco al disparador', async () => {
    const view = render()
    await button(view).trigger('click')
    await flushPromises()
    await pressKey('Escape')
    expect(document.activeElement).toBe(button(view).element)
    await button(view).trigger('click')
    await flushPromises()
    await pressKey('ArrowDown')
    await pressKey('Enter')
    expect(action).toHaveBeenCalled()
    expect(document.activeElement).toBe(button(view).element)
    expect(button(view).attributes('aria-expanded')).toBe('false')
  })

  it('abrir otro deja cerrado el primero', async () => {
    const first = render()
    const second = render()
    await button(first).trigger('click')
    await button(second).trigger('click')
    expect([first, second].map((view) => button(view).attributes('aria-expanded'))).toEqual(['false', 'true'])
  })

  it('deshabilitado no abre', async () => {
    const view = render({ disabled: true })
    await button(view).trigger('click')
    expect(button(view).attributes('disabled')).toBeDefined()
    expect(menu.open).toBe(false)
  })
})
