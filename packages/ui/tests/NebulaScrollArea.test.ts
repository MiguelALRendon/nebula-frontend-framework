import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaScrollArea from '../src/components/NebulaScrollArea.vue'
import { NebulaScrollArea as Exported } from '../src/index'

enableAutoUnmount(afterEach)

interface Metrics {
  scrollTop?: number
  scrollLeft?: number
  scrollHeight?: number
  clientHeight?: number
  scrollWidth?: number
  clientWidth?: number
}

const NATIVE = globalThis.ResizeObserver
afterEach(() => {
  globalThis.ResizeObserver = NATIVE
})

function metrics(element: Element, values: Metrics) {
  for (const [name, value] of Object.entries(values)) Object.defineProperty(element, name, { value, configurable: true })
}

async function area(props: Record<string, unknown> = {}, values: Metrics = {}) {
  const view = mount(NebulaScrollArea, { props: { label: 'Lista', ...props }, slots: { default: '<p>fila</p>' }, attachTo: document.body })
  await flushPromises()
  const scroller = view.get('.scroller')
  metrics(scroller.element, values)
  await scroller.trigger('scroll')
  const on = () => view.findAll('.shadow.on').map((shadow) => shadow.classes().find((name) => ['top', 'bottom', 'left', 'right'].includes(name)))
  return { view, scroller, on }
}

describe('NebulaScrollArea', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaScrollArea)
  })

  it('es una región con nombre, enfocable y con el contenido', async () => {
    const { view, scroller } = await area()
    expect(scroller.attributes('role')).toBe('region')
    expect(scroller.attributes('aria-label')).toBe('Lista')
    expect(scroller.attributes('tabindex')).toBe('0')
    expect(view.text()).toContain('fila')
  })

  it('sin desbordamiento no hay sombras', async () => {
    const { on } = await area({}, { scrollTop: 0, scrollHeight: 100, clientHeight: 100 })
    expect(on()).toEqual([])
  })

  it('arriba del todo solo hay sombra inferior', async () => {
    const { on } = await area({}, { scrollTop: 0, scrollHeight: 500, clientHeight: 100 })
    expect(on()).toEqual(['bottom'])
  })

  it('a la mitad hay las dos', async () => {
    const { on } = await area({}, { scrollTop: 150, scrollHeight: 500, clientHeight: 100 })
    expect(on()).toEqual(['top', 'bottom'])
  })

  it('al final solo hay sombra superior', async () => {
    const { on } = await area({}, { scrollTop: 400, scrollHeight: 500, clientHeight: 100 })
    expect(on()).toEqual(['top'])
  })

  it('con un píxel de diferencia de redondeo se considera final', async () => {
    const { on } = await area({}, { scrollTop: 399.5, scrollHeight: 500, clientHeight: 100 })
    expect(on()).toEqual(['top'])
  })

  it('el eje vertical ignora el desbordamiento horizontal', async () => {
    const { on } = await area({ axis: 'y' }, { scrollLeft: 50, scrollWidth: 900, clientWidth: 100, scrollHeight: 100, clientHeight: 100 })
    expect(on()).toEqual([])
  })

  it('el eje horizontal usa izquierda y derecha', async () => {
    const start = await area({ axis: 'x' }, { scrollLeft: 0, scrollWidth: 900, clientWidth: 100, scrollTop: 40, scrollHeight: 500, clientHeight: 100 })
    expect(start.on()).toEqual(['right'])
    const middle = await area({ axis: 'x' }, { scrollLeft: 300, scrollWidth: 900, clientWidth: 100 })
    expect(middle.on()).toEqual(['left', 'right'])
    const end = await area({ axis: 'x' }, { scrollLeft: 800, scrollWidth: 900, clientWidth: 100 })
    expect(end.on()).toEqual(['left'])
  })

  it('ambos ejes miden los cuatro bordes', async () => {
    const { on } = await area({ axis: 'both' }, { scrollTop: 10, scrollHeight: 500, clientHeight: 100, scrollLeft: 10, scrollWidth: 900, clientWidth: 100 })
    expect(on()).toEqual(['top', 'bottom', 'left', 'right'])
  })

  it('un eje desconocido cae en vertical', async () => {
    const { scroller } = await area({ axis: 'z' })
    expect(scroller.classes()).toContain('axis-y')
  })

  it('maxHeight limita la altura y un valor vacío no pone estilo', async () => {
    expect((await area({ maxHeight: '12rem' })).scroller.attributes('style')).toContain('max-height: 12rem')
    expect((await area({ maxHeight: '  ' })).scroller.attributes('style')).toBeUndefined()
  })

  it('reemite el evento scroll', async () => {
    const { view, scroller } = await area()
    await scroller.trigger('scroll')
    expect(view.emitted('scroll')).toHaveLength(2)
  })

  it('las sombras no atrapan el puntero ni se anuncian', async () => {
    const { view } = await area()
    for (const shadow of view.findAll('.shadow')) expect(shadow.attributes('aria-hidden')).toBe('true')
  })

  it('observa contenedor y contenido, recalcula al cambiar de tamaño y se desconecta al desmontar', async () => {
    const observed: Element[] = []
    const disconnect = vi.fn()
    let callback: () => void = () => undefined
    globalThis.ResizeObserver = class {
      constructor(next: () => void) {
        callback = next
      }
      observe(element: Element) {
        observed.push(element)
      }
      unobserve() {}
      disconnect = disconnect
    } as unknown as typeof ResizeObserver
    const { view, scroller, on } = await area()
    expect(observed).toEqual([scroller.element, view.get('.content').element])
    metrics(scroller.element, { scrollTop: 0, scrollHeight: 500, clientHeight: 100 })
    callback()
    await flushPromises()
    expect(on()).toEqual(['bottom'])
    view.unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('sin ResizeObserver sigue funcionando con el evento de desplazamiento', async () => {
    Reflect.deleteProperty(globalThis, 'ResizeObserver')
    const { on } = await area({}, { scrollTop: 0, scrollHeight: 500, clientHeight: 100 })
    expect(on()).toEqual(['bottom'])
  })

  it.each(['', '   ', undefined])('con label %j no hay región sin nombre y se avisa', async (label) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const view = mount(NebulaScrollArea, { props: { label: label as string }, slots: { default: '<p>x</p>' } })
    await flushPromises()
    const scroller = view.get('.scroller')
    expect(scroller.attributes('role')).toBeUndefined()
    expect(scroller.attributes('aria-label')).toBeUndefined()
    expect(scroller.attributes('tabindex')).toBe('0')
    expect(warn.mock.calls.filter(([message]) => String(message).includes('NebulaScrollArea necesita'))).toHaveLength(1)
    warn.mockRestore()
  })
})
