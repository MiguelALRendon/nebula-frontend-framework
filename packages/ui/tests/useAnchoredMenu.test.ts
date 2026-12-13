import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { closeMenu, menu, menuStore, openMenu, type MenuItem } from '../src/stores/menu'
import { useAnchoredMenu } from '../src/utils/useAnchoredMenu'
import { isOtherOrigin, isScriptHref, isWebHref } from '../src/utils/url'
import { menuElement, menuHost, menuItems, pressKey } from './support/menu-host'

let host: VueWrapper
let view: VueWrapper
let api: ReturnType<typeof useAnchoredMenu>
const action = vi.fn()
const items: MenuItem[] = [{ label: 'A', action }, { label: 'B' }]
let offered = items

const Anchor = defineComponent({
  setup() {
    const button = ref<HTMLElement>()
    api = useAnchoredMenu(
      () => button.value,
      () => ({ items: offered }),
    )
    return () => h('button', { ref: button, class: 'anchor', onClick: () => api.press() }, 'x')
  },
})
const button = () => view.find('button').element as HTMLButtonElement
const down = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
async function click() {
  down(button())
  await view.find('button').trigger('click')
  await flushPromises()
}

beforeEach(() => {
  host = menuHost()
  view = mount(Anchor, { attachTo: document.body })
})
afterEach(() => {
  view.unmount()
  closeMenu()
  host.unmount()
  vi.restoreAllMocks()
  action.mockReset()
  offered = items
  document.body.innerHTML = ''
})

describe('useAnchoredMenu', () => {
  it('abre con una copia propia, enfocando antes el disparador', async () => {
    const spy = vi.spyOn(menuStore, 'openMenu')
    await click()
    expect(spy).toHaveBeenCalledWith(expect.any(Array), 0, 4, { anchorTop: 0 })
    expect(spy.mock.calls[0][0]).not.toBe(items)
    expect(menu.returnFocus).toBe(button())
    expect(api.open.value).toBe(true)
    expect(menuElement()).not.toBeNull()
  })

  it('no abre una lista vacía', () => {
    offered = []
    api.reveal()
    expect(menu.open).toBe(false)
  })

  it('el segundo clic cierra y no reabre, y el tercero abre', async () => {
    await click()
    await click()
    expect(menu.open).toBe(false)
    expect(document.activeElement).toBe(button())
    await click()
    expect(api.open.value).toBe(true)
  })

  it('un puntero abandonado no anula la siguiente activación por teclado', async () => {
    await click()
    down(button())
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(api.open.value).toBe(false)
    await view.find('button').trigger('click')
    expect(api.open.value).toBe(true)
  })

  it('elegir devuelve el foco antes de ejecutar la acción', async () => {
    let focused: Element | null = null
    action.mockImplementation(() => {
      focused = document.activeElement
    })
    await click()
    await pressKey('ArrowDown')
    await pressKey('Enter')
    expect(focused).toBe(button())
    expect(api.open.value).toBe(false)
    expect(menu.items[1].action).toBeUndefined()
  })

  it.each(['resize', 'scroll'])('%s cierra y devuelve el foco que estaba en el menú', async (type) => {
    await click()
    await pressKey('ArrowDown')
    expect(document.activeElement).toBe(menuItems()[0])
    window.dispatchEvent(new Event(type))
    expect(menu.open).toBe(false)
    expect(document.activeElement).toBe(button())
  })

  it('el scroll interno del menú no cierra', async () => {
    await click()
    menuElement()!.dispatchEvent(new Event('scroll'))
    expect(api.open.value).toBe(true)
  })

  it('cerrar con el foco fuera del menú no lo mueve', async () => {
    await click()
    const other = document.body.appendChild(document.createElement('input'))
    other.focus()
    window.dispatchEvent(new Event('resize'))
    expect(document.activeElement).toBe(other)
  })

  it('no toca un menú ajeno', async () => {
    await click()
    openMenu([{ label: 'ajeno' }], 0, 0)
    expect(api.open.value).toBe(false)
    window.dispatchEvent(new Event('scroll'))
    expect(menu.open).toBe(true)
    view.unmount()
    expect(menu.open).toBe(true)
  })

  it('al desmontar cierra el propio y retira los listeners', async () => {
    const removed = vi.spyOn(window, 'removeEventListener')
    await click()
    view.unmount()
    expect(menu.open).toBe(false)
    expect(removed.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['pointerdown', 'keydown', 'resize', 'scroll']))
  })
})

describe('url', () => {
  it.each(['/a', '#a', 'a/b', 'https://x.test', 'HTTP://x.test'])('%s es navegable', (href) => {
    expect(isWebHref(href)).toBe(true)
  })

  it.each([undefined, '', 'javascript:alert(1)', ' java\tscript:alert(1)', 'mailto:a@b.c'])('%j no es navegable', (href) => {
    expect(isWebHref(href)).toBe(false)
  })

  it('reconoce esquemas ejecutables', () => {
    expect(['JavaScript:x', 'vbscript:x', 'data:text/html,x', 'mailto:a@b.c', '/a'].map(isScriptHref)).toEqual([true, true, true, false, false])
  })

  it.each(['\\\\evil.com', '/\\evil.com', 'https:evil.com', 'ht\ttps://evil.com', '\u0001https://evil.com'])('%j es de otro origen', (href) => {
    expect(isOtherOrigin(href)).toBe(true)
  })

  it('solo es de otro origen una URL absoluta ajena', () => {
    expect(['https://ejemplo.test/a', '//ejemplo.test', `${window.location.origin}/a`, '/a', 'mailto:a@b.c', 'http://['].map(isOtherOrigin)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
    ])
  })
})
