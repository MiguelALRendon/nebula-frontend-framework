import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NebulaAnchorNav from '../src/components/NebulaAnchorNav.vue'
import { NebulaAnchorNav as exported } from '../src/index'
import { theme } from '../src/stores/theme'
import { setLocale } from '../src/utils/i18n'
import { installObserver, type FakeObserver } from './support/intersection-observer'

const items = [
  { id: 'datos', label: 'Datos' },
  { id: 'entrega', label: 'Entrega' },
  { id: 'fantasma', label: 'Fantasma' },
]

let views: VueWrapper[] = []
let observers: FakeObserver[] = []

beforeEach(() => {
  observers = installObserver(vi.stubGlobal)
  document.body.innerHTML = '<section id="datos"></section><section id="entrega" tabindex="0"></section>'
})
afterEach(() => {
  views.forEach((view) => view.unmount())
  views = []
  theme.motion = 'system'
  setLocale('es')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

async function render(props: Record<string, unknown> = {}) {
  const view = mount(NebulaAnchorNav, { props: { items, ...props }, attachTo: document.body })
  views.push(view)
  await flushPromises()
  return view
}
const section = (id: string) => document.getElementById(id)!
const current = (view: VueWrapper) => view.findAll('[aria-current="location"]').map((link) => link.text())
function click(element: Element, init: MouseEventInit = {}) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init })
  element.dispatchEvent(event)
  return event
}

describe('NebulaAnchorNav', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaAnchorNav)
  })

  it('pinta un enlace por elemento dentro de una navegación con nombre', async () => {
    const view = await render()
    expect(view.find('nav').attributes('aria-label')).toBe('En esta página')
    expect(view.findAll('a').map((link) => link.attributes('href'))).toEqual(['#datos', '#entrega', '#fantasma'])
    expect(current(view)).toEqual([])
  })

  it('observa solo las secciones que existen y descuenta el offset', async () => {
    await render({ offset: 64 })
    expect(observers).toHaveLength(1)
    expect(observers[0].targets).toEqual([section('datos'), section('entrega')])
    expect(observers[0].rootMargin).toBe('-65px 0px 0px 0px')
  })

  it('marca la primera visible según el orden y conserva la última si no hay ninguna', async () => {
    const view = await render()
    await observers[0].show({ entrega: true })
    expect(current(view)).toEqual(['Entrega'])
    await observers[0].show({ datos: true })
    expect(current(view)).toEqual(['Datos'])
    await observers[0].show({ datos: false })
    expect(current(view)).toEqual(['Entrega'])
    await observers[0].show({ entrega: false })
    expect(current(view)).toEqual(['Entrega'])
  })

  it('vuelve a observar al cambiar los elementos o el offset', async () => {
    const view = await render()
    await view.setProps({ items: items.slice(0, 1) })
    await flushPromises()
    expect(observers[0].disconnected).toBe(true)
    expect(observers[1].targets).toEqual([section('datos')])
    await view.setProps({ offset: 8 })
    await flushPromises()
    expect(observers[2].rootMargin).toBe('-9px 0px 0px 0px')
  })

  it('desconecta al desmontar y no observa si se desmonta antes de pintar', async () => {
    const view = await render()
    view.unmount()
    expect(observers[0].disconnected).toBe(true)
    mount(NebulaAnchorNav, { props: { items } }).unmount()
    await flushPromises()
    expect(observers).toHaveLength(1)
    views = []
  })

  it('al hacer clic desplaza, enfoca la sección y actualiza el hash sin perder el estado', async () => {
    const view = await render({ offset: 40 })
    const scroll = vi.fn()
    section('datos').scrollIntoView = scroll
    const replace = vi.spyOn(history, 'replaceState')
    const event = click(view.find('a').element)
    expect(event.defaultPrevented).toBe(true)
    expect(section('datos').style.scrollMarginTop).toBe('40px')
    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth' })
    expect(section('datos').getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(section('datos'))
    expect(replace).toHaveBeenCalledWith(history.state, '', '#datos')
  })

  it('con movimiento reducido salta sin animar y respeta el tabindex propio', async () => {
    theme.motion = 'reduce'
    const view = await render()
    const scroll = vi.fn()
    section('entrega').scrollIntoView = scroll
    click(view.findAll('a')[1].element)
    expect(scroll).toHaveBeenCalledWith({ behavior: 'auto' })
    expect(section('entrega').getAttribute('tabindex')).toBe('0')
  })

  it('deja al navegador un clic con modificador o a una sección inexistente', async () => {
    const view = await render()
    const links = view.findAll('a')
    const replace = vi.spyOn(history, 'replaceState')
    expect(click(links[0].element, { ctrlKey: true }).defaultPrevented).toBe(false)
    expect(click(links[2].element).defaultPrevented).toBe(false)
    expect(replace).not.toHaveBeenCalled()
  })

  it('observa una sección montada después', async () => {
    await render()
    const late = document.body.appendChild(document.createElement('section'))
    late.id = 'fantasma'
    await vi.waitFor(() => expect(observers.at(-1)!.targets).toEqual([section('datos'), section('entrega'), late]))
  })

  it('no reinicia la observación por cambios ajenos a las secciones', async () => {
    await render()
    document.body.appendChild(document.createElement('div'))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(observers).toHaveLength(1)
  })

  function scrolled(top: number) {
    const page = document.documentElement
    Object.defineProperties(page, {
      scrollTop: { configurable: true, value: top },
      clientHeight: { configurable: true, value: 500 },
      scrollHeight: { configurable: true, value: 1000 },
    })
    document.dispatchEvent(new Event('scroll'))
    return flushPromises()
  }
  afterEach(() => {
    for (const key of ['scrollTop', 'clientHeight', 'scrollHeight']) delete (document.documentElement as unknown as Record<string, unknown>)[key]
  })

  it('al final de la página marca la última sección', async () => {
    const view = await render()
    await observers[0].show({ datos: true, entrega: true })
    await scrolled(500)
    expect(current(view)).toEqual(['Entrega'])
    await scrolled(200)
    expect(current(view)).toEqual(['Datos'])
  })

  it.each(['wheel', 'touchmove', 'pointerdown', 'keydown'])('la sección elegida sigue marcada hasta que el usuario actúa (%s)', async (type) => {
    const view = await render()
    section('entrega').scrollIntoView = vi.fn()
    await observers[0].show({ datos: true })
    click(view.findAll('a')[1].element)
    await observers[0].show({ datos: true })
    expect(current(view)).toEqual(['Entrega'])
    window.dispatchEvent(new Event(type))
    await observers[0].show({ datos: true })
    expect(current(view)).toEqual(['Datos'])
  })

  it('traduce el nombre al inglés', async () => {
    setLocale('en')
    expect((await render()).find('nav').attributes('aria-label')).toBe('On this page')
  })
})
