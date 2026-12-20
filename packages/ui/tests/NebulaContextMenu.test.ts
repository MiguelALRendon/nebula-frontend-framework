import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaContextMenu from '../src/components/NebulaContextMenu.vue'
import { closeMenu, createMenuStore, menu, NEBULA_MENU, openMenu } from '../src/stores/menu'

enableAutoUnmount(afterEach)
afterEach(() => {
  closeMenu()
  document.body.innerHTML = ''
})

const items = [{ label: 'Editar' }, { label: 'Duplicar' }]

const area = (props: Record<string, unknown> = {}, slot = '<p>Zona</p>') =>
  mount(NebulaContextMenu, { props: { items, ...props }, slots: { default: slot }, attachTo: document.body })

function rightClick(target: Element, clientX = 40, clientY = 50): MouseEvent {
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX, clientY })
  target.dispatchEvent(event)
  return event
}

describe('NebulaContextMenu', () => {
  it('abre el menú de la librería en el cursor y avisa', async () => {
    const view = area()
    const event = rightClick(view.find('p').element)
    await flushPromises()
    expect(event.defaultPrevented).toBe(true)
    expect(menu.open).toBe(true)
    expect(menu.items).toEqual(items)
    expect([menu.x, menu.y, menu.title]).toEqual([40, 50, ''])
    expect(view.emitted('open')).toHaveLength(1)
  })

  it('con el teclado se coloca junto al área', () => {
    const view = area()
    rightClick(view.element, 0, 0)
    const box = view.element.getBoundingClientRect()
    expect([menu.x, menu.y]).toEqual([box.left + 24, box.bottom])
  })

  it.each([
    { key: 'ContextMenu', shiftKey: false },
    { key: 'F10', shiftKey: true },
  ])('abre con la tecla $key junto al área y evita el menú nativo', ({ key, shiftKey }) => {
    const view = area()
    const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
    view.element.dispatchEvent(event)
    const box = view.element.getBoundingClientRect()
    expect(event.defaultPrevented).toBe(true)
    expect(menu.open).toBe(true)
    expect([menu.x, menu.y]).toEqual([box.left + 24, box.bottom])
  })

  it('ignora F10 sin Mayús', () => {
    const view = area()
    view.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true, cancelable: true }))
    expect(menu.open).toBe(false)
  })

  it.each(['<input />', '<textarea></textarea>', '<div contenteditable="true">x</div>'])('respeta el menú nativo sobre %s', (slot) => {
    const view = area({}, slot)
    const event = rightClick(view.element.firstElementChild!)
    expect(event.defaultPrevented).toBe(false)
    expect(menu.open).toBe(false)
    expect(view.emitted('open')).toBeUndefined()
  })

  it.each([{ disabled: true }, { items: [] }])('con %o no abre ni bloquea el menú nativo', (props) => {
    const view = area(props)
    const event = rightClick(view.element)
    expect(event.defaultPrevented).toBe(false)
    expect(menu.open).toBe(false)
  })

  it.each([
    [{ items: () => items }, ''],
    [{ items: () => ({ title: 'De la función', items }) }, 'De la función'],
    [{ items: () => ({ title: 'De la función', items }), title: 'Propio' }, 'Propio'],
    [{ title: 'Propio' }, 'Propio'],
  ])('resuelve elementos y título de %o', (props, title) => {
    const view = area(props)
    rightClick(view.element)
    expect(menu.items).toEqual(items)
    expect(menu.title).toBe(title)
  })

  it('es enfocable solo si su contenido no lo es y no está deshabilitada', async () => {
    const view = area()
    await flushPromises()
    expect(view.attributes('tabindex')).toBe('0')
    await view.setProps({ disabled: true })
    expect(view.attributes('tabindex')).toBeUndefined()
    const interactive = area({}, '<button>Algo</button>')
    await flushPromises()
    expect(interactive.attributes('tabindex')).toBeUndefined()
  })

  it('avisa una vez al cerrarse su menú', async () => {
    const view = area()
    rightClick(view.element)
    await flushPromises()
    rightClick(view.element)
    await flushPromises()
    expect(view.emitted('close')).toBeUndefined()
    closeMenu()
    await flushPromises()
    openMenu([{ label: 'Ajeno' }], 0, 0)
    await flushPromises()
    closeMenu()
    await flushPromises()
    expect(view.emitted('close')).toHaveLength(1)
  })

  it('avisa del cierre cuando otro menú lo sustituye', async () => {
    const view = area()
    rightClick(view.element)
    await flushPromises()
    openMenu([{ label: 'Ajeno' }], 0, 0)
    await flushPromises()
    expect(view.emitted('close')).toHaveLength(1)
  })

  it('usa el menú inyectado', () => {
    const store = createMenuStore()
    const view = mount(NebulaContextMenu, {
      props: { items },
      global: { provide: { [NEBULA_MENU as symbol]: store } },
      attachTo: document.body,
    })
    rightClick(view.element)
    expect(store.menu.open).toBe(true)
    expect(menu.open).toBe(false)
  })

  it('al desmontar el anfitrión cierra su menú abierto y no toca el de otro', async () => {
    const view = area()
    rightClick(view.find('p').element)
    await flushPromises()
    expect(menu.open).toBe(true)
    view.unmount()
    expect(menu.open).toBe(false)
    const other = area()
    openMenu([{ label: 'Ajeno' }], 1, 1)
    other.unmount()
    expect(menu.open).toBe(true)
  })
})
