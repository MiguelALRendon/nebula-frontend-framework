import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import NebulaBreadcrumb from '../src/components/NebulaBreadcrumb.vue'
import NebulaGlassMenu from '../src/components/NebulaGlassMenu.vue'
import { NebulaBreadcrumb as exported } from '../src/index'
import { closeMenu, menu } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'

type HappyWindow = Window & { happyDOM: { setViewport(size: { width: number }): void } }
const viewport = (width: number) => (window as unknown as HappyWindow).happyDOM.setViewport({ width })

let views: VueWrapper[] = []
beforeEach(() => viewport(1200))
afterEach(() => {
  views.forEach((view) => view.unmount())
  views = []
  closeMenu()
  setLocale('es')
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const items = [{ label: 'Inicio', href: '/inicio' }, { label: 'Ventas', href: '/ventas' }, { label: 'Zona' }]

function render(props: Record<string, unknown> = {}) {
  const view = mount(NebulaBreadcrumb, { props: { items, ...props }, attachTo: document.body })
  views.push(view)
  return view
}
function click(element: Element, init: MouseEventInit = {}) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init })
  element.dispatchEvent(event)
  return event
}
const nodes = (view: VueWrapper) => view.findAll('li').map((li) => li.text() || li.find('button').attributes('aria-label'))

describe('NebulaBreadcrumb', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaBreadcrumb)
  })

  it('pinta ancestros como enlaces, el texto sin destino y la página actual', () => {
    const view = render({ current: 'Pedido' })
    expect(view.findAll('a').map((link) => link.attributes('href'))).toEqual(['/inicio', '/ventas'])
    expect(view.find('.bc-text').text()).toBe('Zona')
    expect(view.findAll('[aria-current="page"]').map((node) => node.text())).toEqual(['Pedido'])
    expect(view.findAll('li > svg.n-icon')).toHaveLength(3)
    expect(view.find('nav').attributes('aria-label')).toBe('Ruta de navegación')
  })

  it('sin current no marca ninguna página y sin nada no renderiza', () => {
    expect(render().find('[aria-current]').exists()).toBe(false)
    expect(render({ items: [] }).find('nav').exists()).toBe(false)
  })

  it('un href javascript no genera enlace ni navega', () => {
    const view = render({ items: [{ label: 'Malo', href: 'javascript:alert(1)' }] })
    expect(view.find('a').exists()).toBe(false)
    expect(view.find('.bc-text').text()).toBe('Malo')
  })

  it('interactivo convierte en enlace lo que no tiene destino web y frena la navegación', () => {
    const navigate = vi.fn()
    const view = render({
      items: [
        { id: 'z', label: 'Zona' },
        { label: 'Malo', href: 'javascript:alert(1)' },
      ],
      interactive: true,
      navigate,
    })
    const links = view.findAll('a')
    expect(links.map((link) => link.attributes('href'))).toEqual(['#', '#'])
    expect(links.map((link) => click(link.element).defaultPrevented)).toEqual([true, true])
    expect(navigate).not.toHaveBeenCalled()
    expect(view.emitted('item-click')!.map(([item, index]) => [(item as { label: string }).label, index])).toEqual([
      ['Zona', 0],
      ['Malo', 1],
    ])
  })

  it('una miga de grupo sin id ni destino no es enlace aunque sea interactivo', () => {
    const view = render({ items: [{ label: 'Gestión' }, { id: 'p', label: 'Proyectos' }], interactive: true })
    expect(view.findAll('a').map((link) => link.text())).toEqual(['Proyectos'])
    expect(view.find('.bc-text').text()).toBe('Gestión')
  })

  it('con navigate un clic simple se delega y uno con modificador no', () => {
    const navigate = vi.fn()
    const view = render({ navigate })
    const link = view.find('a').element
    expect(click(link, { ctrlKey: true }).defaultPrevented).toBe(false)
    expect(navigate).not.toHaveBeenCalled()
    expect(click(link).defaultPrevented).toBe(true)
    expect(navigate).toHaveBeenCalledWith(items[0])
  })

  it('si quien escucha cancela el clic no se navega', () => {
    const navigate = vi.fn()
    const view = render({ navigate, onItemClick: (_: unknown, __: number, event: MouseEvent) => event.preventDefault() })
    click(view.find('a').element)
    expect(navigate).not.toHaveBeenCalled()
  })

  it('en móvil colapsa al primero, el botón y el último y abre los intermedios', async () => {
    viewport(600)
    const navigate = vi.fn()
    const provider = mount({ render: () => h(NebulaGlassMenu) }, { attachTo: document.body })
    views.push(provider)
    const view = render({ current: 'Pedido', navigate })
    expect(nodes(view)).toEqual(['Inicio', 'Mostrar ruta completa', 'Pedido'])
    const more = view.find('.bc-more')
    expect(more.attributes('aria-haspopup')).toBe('menu')
    expect(more.attributes('aria-expanded')).toBe('false')
    await more.trigger('click')
    expect(more.attributes('aria-expanded')).toBe('true')
    expect(menu.items.map((item) => [item.label, item.disabled])).toEqual([
      ['Ventas', false],
      ['Zona', true],
    ])
    menu.items[0].action!()
    expect(navigate).toHaveBeenCalledWith(items[1])
    expect(view.emitted('item-click')![0].slice(0, 2)).toEqual([items[1], 1])
  })

  it('sin current el último es el último ancestro y los intermedios no lo incluyen', async () => {
    viewport(600)
    const view = render()
    expect(nodes(view)).toEqual(['Inicio', 'Mostrar ruta completa', 'Zona'])
    await view.find('.bc-more').trigger('click')
    expect(menu.items.map((item) => item.label)).toEqual(['Ventas'])
  })

  it('elegir en el menú sin navigate usa la ubicación y sin destino no navega', async () => {
    viewport(600)
    const assign = vi.spyOn(window.location, 'assign').mockImplementation(() => undefined)
    const view = render({ current: 'Pedido', interactive: true })
    await view.find('.bc-more').trigger('click')
    menu.items[1].action!()
    expect(assign).not.toHaveBeenCalled()
    menu.items[0].action!()
    expect(assign).toHaveBeenCalledWith('/ventas')
    await flushPromises()
  })

  it('con dos elementos o sin colapso no se colapsa', () => {
    viewport(600)
    expect(
      render({ items: items.slice(0, 2) })
        .find('.bc-more')
        .exists(),
    ).toBe(false)
    expect(render({ collapse: false }).find('.bc-more').exists()).toBe(false)
  })

  it('usa el diccionario en inglés y admite una etiqueta propia', async () => {
    setLocale('en')
    viewport(600)
    const view = render()
    expect(view.find('nav').attributes('aria-label')).toBe('Breadcrumb')
    expect(view.find('.bc-more').attributes('aria-label')).toBe('Show full path')
    await view.setProps({ label: 'Propia' })
    expect(view.find('nav').attributes('aria-label')).toBe('Propia')
  })
})
