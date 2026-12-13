import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, ref } from 'vue'
import NebulaTabStrip from '../src/components/NebulaTabStrip.vue'
import { NebulaTabStrip as exported } from '../src/index'
import { registerIcons } from '../src/icons'
import { closeMenu, menu } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'
import type { ShellTab } from '../src/utils/shell/tabs'

let views: VueWrapper[] = []
let view: VueWrapper
afterEach(() => {
  views.forEach((mounted) => mounted.unmount())
  views = []
  closeMenu()
  setLocale('es')
})

const tabs = (): ShellTab[] => [
  { id: 'home', title: 'Inicio', icon: 'home', closable: false },
  { id: 'list', title: 'Proyectos', icon: 'projects' },
  { id: 'd1', title: 'Atlas', parent: 'list' },
  { id: 'd2', title: 'Boreal', parent: 'list' },
  { id: 'z', title: 'Zeta' },
]

function render(initial: { tabs?: ShellTab[]; active?: string; collapsedGroups?: Record<string, boolean> } = {}) {
  const state = { tabs: tabs(), active: 'home', collapsedGroups: {}, ...initial }
  view = mount(NebulaTabStrip, {
    attachTo: document.body,
    props: {
      ...state,
      'onUpdate:tabs': (value: ShellTab[]) => view.setProps({ tabs: value }),
      'onUpdate:active': (value: string) => view.setProps({ active: value }),
      'onUpdate:collapsedGroups': (value: Record<string, boolean>) => view.setProps({ collapsedGroups: value }),
    },
  })
  views.push(view)
  return view
}

const tabAt = (id: string) => view.find(`[data-item="${id}"] [role="tab"]`)
const titles = () => view.findAll('[role="tab"]').map((tab) => tab.text())
const selected = () => view.findAll('[role="tab"][aria-selected="true"]').map((tab) => tab.text())
const button = (label: string) => view.find(`button[aria-label="${label}"]`)
const press = async (id: string, key: string, extra: Record<string, unknown> = {}) => {
  await tabAt(id).trigger('keydown', { key, ...extra })
  await flushPromises()
}
const run = async (label: string) => {
  menu.items.find((item) => item.label === label)!.action!()
  await flushPromises()
}

describe('NebulaTabStrip', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaTabStrip)
  })

  it('sin props queda vacía y sin errores', async () => {
    view = mount(NebulaTabStrip)
    views.push(view)
    expect(view.findAll('[role="tab"]')).toHaveLength(0)
    expect(button('Todas las pestañas (0)').attributes('disabled')).toBeDefined()
    expect(button('Pestaña anterior').attributes('disabled')).toBeDefined()
    expect(button('Pestaña siguiente').attributes('disabled')).toBeDefined()
  })

  it('pinta tablist con una sola pestaña tabulable y botones ocultos al árbol accesible', () => {
    render({ active: 'd1' })
    expect(view.find('[role="tablist"]').attributes('aria-label')).toBe('Pestañas del espacio de trabajo')
    expect(titles()).toEqual(['Inicio', 'Proyectos', 'Atlas', 'Boreal', 'Zeta'])
    expect(selected()).toEqual(['Atlas'])
    expect(view.findAll('[role="tab"][tabindex="0"]').map((tab) => tab.text())).toEqual(['Atlas'])
    const hidden = view.findAll('.tablist button:not([role="tab"])')
    expect(hidden).toHaveLength(5)
    expect(hidden.every((item) => item.attributes('aria-hidden') === 'true' && item.attributes('tabindex') === '-1')).toBe(true)
    expect(view.find('[data-item="home"] .tab-close').exists()).toBe(false)
    expect(view.find('[data-item="z"] .tab-close').attributes('title')).toBe('Cerrar Zeta')
  })

  it('con una activa inexistente deja tabulable la primera', () => {
    render({ active: 'nada' })
    expect(selected()).toEqual([])
    expect(tabAt('home').attributes('tabindex')).toBe('0')
  })

  it('la madre describe cuántos detalles tiene y si están colapsados', async () => {
    render()
    const description = () => document.getElementById(tabAt('list').attributes('aria-describedby')!)!.textContent
    expect(description()).toBe('2 detalles abiertos')
    await view.find('.group-toggle').trigger('click')
    expect(description()).toBe('2 detalles abiertos, colapsados')
    expect(view.find('.group-count').text()).toBe('2')
    await view.setProps({ tabs: tabs().filter((tab) => tab.id !== 'd2') })
    expect(description()).toBe('1 detalle abierto, colapsado')
  })

  it('colapsar con una hija activa activa la madre', async () => {
    render({ active: 'd2' })
    await view.find('.group-toggle').trigger('click')
    expect(titles()).toEqual(['Inicio', 'Proyectos', 'Zeta'])
    expect(selected()).toEqual(['Proyectos'])
    await view.find('.group-toggle').trigger('click')
    expect(titles()).toHaveLength(5)
  })

  it('una activa que llega desde fuera a una hija colapsada expande el grupo', async () => {
    render({ collapsedGroups: { list: true } })
    await view.setProps({ active: 'd1' })
    await flushPromises()
    expect(selected()).toEqual(['Atlas'])
    expect(view.emitted('update:collapsedGroups')!.at(-1)).toEqual([{ list: false }])
  })

  it('clic activa y los botones anterior y siguiente recorren las visibles', async () => {
    render()
    await tabAt('list').trigger('click')
    expect(selected()).toEqual(['Proyectos'])
    await button('Pestaña siguiente').trigger('click')
    expect(selected()).toEqual(['Atlas'])
    await button('Pestaña anterior').trigger('click')
    await button('Pestaña anterior').trigger('click')
    expect(selected()).toEqual(['Inicio'])
  })

  it('las flechas, Inicio y Fin mueven foco y activan, con vuelta en los extremos', async () => {
    render()
    const moves: [string, string, string][] = [
      ['home', 'ArrowRight', 'list'],
      ['list', 'ArrowLeft', 'home'],
      ['home', 'ArrowLeft', 'z'],
      ['z', 'ArrowRight', 'home'],
      ['home', 'End', 'z'],
      ['z', 'Home', 'home'],
    ]
    for (const [from, key, to] of moves) {
      await press(from, key)
      expect(view.emitted('update:active')!.at(-1)).toEqual([to])
      expect(document.activeElement).toBe(tabAt(to).element)
    }
  })

  it('una tecla ajena no hace nada', async () => {
    render()
    await press('home', 'a')
    await press('home', 'F10')
    expect(view.emitted('update:active')).toBeUndefined()
    expect(menu.open).toBe(false)
  })

  it('Supr cierra la enfocada, pero no la que declara closable false', async () => {
    render({ active: 'z' })
    await press('home', 'Delete')
    expect(view.emitted('close')).toBeUndefined()
    ;(tabAt('z').element as HTMLElement).focus()
    await press('z', 'Delete')
    expect(view.emitted('close')).toEqual([['z']])
    expect(selected()).toEqual(['Boreal'])
    expect(document.activeElement).toBe(tabAt('d2').element)
  })

  it('cerrar la única pestaña deja la tira vacía', async () => {
    render({ tabs: [{ id: 'a', title: 'A' }], active: 'a' })
    ;(tabAt('a').element as HTMLElement).focus()
    await press('a', 'Delete')
    expect(titles()).toEqual([])
    expect(view.emitted('update:active')!.at(-1)).toEqual([''])
  })

  it('si no queda activa, el foco pasa a la primera que sobrevive', async () => {
    render({
      tabs: [
        { id: 'a', title: 'A' },
        { id: 'b', title: 'B' },
      ],
      active: 'a',
    })
    ;(tabAt('a').element as HTMLElement).focus()
    await press('a', 'Delete')
    expect(document.activeElement).toBe(tabAt('b').element)
  })

  it('el botón y el clic central cierran; cerrar la madre activa la anterior', async () => {
    render({ active: 'd1' })
    await view.find('[data-item="list"] .tab-close').trigger('click')
    expect(titles()).toEqual(['Inicio', 'Zeta'])
    expect(selected()).toEqual(['Inicio'])
    await view.find('[data-item="z"]').trigger('auxclick', { button: 1 })
    expect(titles()).toEqual(['Inicio'])
    expect(view.emitted('close')).toEqual([['list'], ['z']])
  })

  it('funciona sin v-model de activa ni de grupos', async () => {
    view = mount(NebulaTabStrip, { attachTo: document.body, props: { tabs: tabs() } })
    views.push(view)
    await tabAt('d1').trigger('click')
    await view.find('.group-toggle').trigger('click')
    expect(selected()).toEqual(['Proyectos'])
    expect(titles()).toEqual(['Inicio', 'Proyectos', 'Zeta'])
  })

  it('Shift+F10 y la tecla de menú abren las acciones de la pestaña', async () => {
    render({ active: 'd1' })
    await press('list', 'F10', { shiftKey: true })
    expect(menu.title).toBe('Proyectos')
    expect(menu.items.map((item) => item.label)).toEqual(['Activar', 'Colapsar detalles', undefined, 'Cerrar', 'Cerrar las demás', 'Cerrar las de la derecha'])
    await run('Colapsar detalles')
    expect(selected()).toEqual(['Proyectos'])
    await press('list', 'ContextMenu')
    expect(menu.items[1].label).toBe('Mostrar detalles')
    await run('Activar')
    await press('home', 'ContextMenu')
    expect(menu.items.find((item) => item.label === 'Cerrar')!.disabled).toBe(true)
    expect(menu.items).toHaveLength(5)
  })

  it('el menú cierra, cierra las demás y las de la derecha y avisa', async () => {
    render({ active: 'z' })
    await view.find('[data-item="list"]').trigger('contextmenu')
    await run('Cerrar las de la derecha')
    expect(titles()).toEqual(['Inicio', 'Proyectos'])
    expect(selected()).toEqual(['Proyectos'])
    await view.setProps({ tabs: tabs(), active: 'home' })
    await view.find('[data-item="d1"]').trigger('contextmenu')
    await run('Cerrar las demás')
    expect(titles()).toEqual(['Inicio', 'Proyectos', 'Atlas'])
    expect(selected()).toEqual(['Atlas'])
    await view.find('[data-item="d1"]').trigger('contextmenu')
    await run('Cerrar')
    expect(view.emitted('close-right')).toEqual([['list']])
    expect(view.emitted('close-others')).toEqual([['d1']])
    expect(view.emitted('close')).toEqual([['d1']])
  })

  it('«todas las pestañas» lista también las colapsadas y activa la elegida', async () => {
    render({ collapsedGroups: { list: true } })
    await button('Todas las pestañas (5)').trigger('click')
    expect(menu.title).toBe('5 pestañas abiertas')
    expect(menu.items.map((item) => [item.label, item.checked])).toContainEqual(['↳ Atlas', false])
    await run('↳ Atlas')
    expect(selected()).toEqual(['Atlas'])
    await view.setProps({ tabs: [{ id: 'a', title: 'A' }] })
    await button('Todas las pestañas (1)').trigger('click')
    expect(menu.title).toBe('1 pestaña abierta')
  })

  it('la rueda vertical desplaza la tira y la horizontal se deja pasar', () => {
    render()
    const strip = view.find('.strip').element as HTMLElement
    const scrollBy = vi.fn()
    strip.scrollBy = scrollBy
    const vertical = new WheelEvent('wheel', { deltaY: 40, cancelable: true })
    const horizontal = new WheelEvent('wheel', { deltaX: 40, cancelable: true })
    strip.dispatchEvent(vertical)
    strip.dispatchEvent(horizontal)
    expect(scrollBy.mock.calls).toEqual([[{ left: 40 }]])
    expect(vertical.defaultPrevented).toBe(true)
    expect(horizontal.defaultPrevented).toBe(false)
  })

  it('desplaza la activa a la vista por ambos lados', async () => {
    render()
    const strip = view.find('.strip').element as HTMLElement
    const scrollBy = vi.fn()
    strip.scrollBy = scrollBy
    strip.getBoundingClientRect = () => ({ left: 0, right: 100 }) as DOMRect
    const place = (id: string, left: number) => {
      ;(view.find(`[data-item="${id}"]`).element as HTMLElement).getBoundingClientRect = () => ({ left, right: left + 50, width: 50 }) as DOMRect
    }
    place('z', 200)
    place('list', -30)
    await view.setProps({ active: 'z' })
    await flushPromises()
    expect(scrollBy.mock.calls.at(-1)).toEqual([{ left: 150, behavior: 'smooth' }])
    expect(view.find('.liquid').classes()).not.toContain('back')
    await view.setProps({ active: 'list' })
    await flushPromises()
    expect(scrollBy.mock.calls.at(-1)).toEqual([{ left: -30, behavior: 'smooth' }])
    expect(view.find('.liquid').classes()).toContain('back')
  })

  it('usa los textos en inglés', async () => {
    setLocale('en')
    render()
    await view.find('[data-item="z"]').trigger('contextmenu')
    expect(menu.items.map((item) => item.label)).toContain('Close others')
    expect(view.find('[role="tablist"]').attributes('aria-label')).toBe('Workspace tabs')
    expect(button('All tabs (5)').exists()).toBe(true)
  })

  it('pinta los iconos con y sin registerIcons', () => {
    render()
    expect(view.find('[data-item="home"] .tab svg').exists()).toBe(true)
    registerIcons({ home: { render: () => h('i', { class: 'propio' }) } })
    render()
    expect(view.find('[data-item="home"] .tab .propio').exists()).toBe(true)
  })

  it('en modo controlado sin respuesta del padre no cambia', async () => {
    const active = ref('home')
    view = mount(NebulaTabStrip, { props: { tabs: tabs(), active: active.value } })
    views.push(view)
    await tabAt('z').trigger('click')
    expect(view.emitted('update:active')).toEqual([['z']])
    expect(selected()).toEqual(['Inicio'])
  })

  it('avisa en consola de los ids repetidos y cerrar uno deja el otro', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render({
      tabs: [
        { id: 'x', title: 'Primera' },
        { id: 'x', title: 'Segunda' },
      ],
      active: 'x',
    })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('x'))
    expect(titles()).toEqual(['Primera'])
    await view.find('[data-item="x"] .tab-close').trigger('click')
    expect(titles()).toEqual(['Segunda'])
    warn.mockRestore()
  })

  it('revela la activa al montar y al estrecharse el contenedor', async () => {
    let resize = (): void => undefined
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe(): void {}
        disconnect(): void {}
      },
    )
    let width = 300
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const frame = this.classList.contains('strip')
      return { left: frame ? 0 : 400, right: frame ? width : 500, width: frame ? width : 100, top: 0, bottom: 0 } as DOMRect
    })
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollBy').mockImplementation(() => undefined)
    render({ active: 'z' })
    await flushPromises()
    expect(scroll).toHaveBeenLastCalledWith(expect.objectContaining({ left: 200 }))
    width = 150
    resize()
    expect(scroll).toHaveBeenLastCalledWith(expect.objectContaining({ left: 350 }))
    rect.mockRestore()
    scroll.mockRestore()
    vi.unstubAllGlobals()
  })
})
