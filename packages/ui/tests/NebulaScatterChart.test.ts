import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaScatterChart from '../src/components/NebulaScatterChart.vue'
import { NebulaScatterChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const points = [
  { id: 'a', label: 'Alfa', x: 10, y: 20, size: 10 },
  { id: 'b', label: 'Beta', x: 30, y: 5, size: 40 },
  { id: 'c', label: 'Gamma', x: 20, y: 35 },
]
const scatter = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaScatterChart, { props: { points, ariaLabel: 'Clientes', ...props }, ...options })
const dots = (view: ReturnType<typeof scatter>) => view.findAll('circle.dot')
const marks = (view: ReturnType<typeof scatter>) => view.findAll('[role="button"]')
const radius = (view: ReturnType<typeof scatter>, index: number) => Number(dots(view)[index].attributes('r'))

describe('NebulaScatterChart', () => {
  it('sin puntos, sin arreglo o con coordenadas no finitas muestra el estado vacío', () => {
    const bad = [
      { id: 'a', x: Number.NaN, y: 1 },
      { id: 'b', x: 1, y: Number.POSITIVE_INFINITY },
    ]
    for (const value of [[], bad, undefined as never]) {
      const view = scatter({ points: value })
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('table').exists()).toBe(false)
    }
  })

  it('descarta solo los puntos no válidos', () => {
    const view = scatter({ points: [...points, { id: 'x', x: Number.NaN, y: 1 }] })
    expect(dots(view)).toHaveLength(3)
    expect(view.html()).not.toContain('NaN')
  })

  it('un solo punto funciona sin dividir entre cero', () => {
    const view = scatter({ points: [{ id: 'a', x: 5, y: 5 }] })
    expect(dots(view)).toHaveLength(1)
    expect(view.html()).not.toContain('NaN')
    expect(radius(view, 0)).toBe(8)
  })

  it('el radio crece con el tamaño y sin tamaño usa el valor por defecto', () => {
    const view = scatter()
    const sorted = [...points].sort((a, b) => a.x - b.x)
    const byId = Object.fromEntries(sorted.map((point, index) => [point.id, radius(view, index)]))
    expect(byId.b).toBe(16)
    expect(byId.a).toBeGreaterThan(5)
    expect(byId.a).toBeLessThan(byId.b)
    expect(byId.c).toBe(8)
    const zero = scatter({
      points: [
        { id: 'a', x: 1, y: 1, size: 0 },
        { id: 'b', x: 2, y: 2, size: -4 },
      ],
    })
    expect(radius(zero, 0)).toBe(8)
    expect(radius(zero, 1)).toBe(8)
  })

  it('la zona activa mide al menos 12 de radio aunque el punto sea pequeño', () => {
    const view = scatter()
    for (const mark of marks(view)) expect(Number(mark.attributes('r'))).toBeGreaterThanOrEqual(12)
  })

  it('doce puntos con color propio conservan sus doce colores y el resto cicla', () => {
    const twelve = Array.from({ length: 12 }, (_, index) => ({ id: `p${index}`, x: index, y: index * 2, color: `rgb(${index} 5 5)` }))
    const fills = dots(scatter({ points: twelve })).map((dot) => (dot.element as SVGElement).style.fill)
    expect(new Set(fills).size).toBe(12)
    const plain = dots(
      scatter({
        points: [
          { id: 'a', x: 1, y: 1 },
          { id: 'b', x: 2, y: 2 },
        ],
      }),
    ).map((dot) => (dot.element as SVGElement).style.fill)
    expect(plain).toEqual([seriesColor(0), seriesColor(1)])
  })

  it('cada punto es un botón con nombre, ordenado por x, con una sola parada', () => {
    const view = scatter()
    expect(marks(view).filter((mark) => mark.attributes('tabindex') === '0')).toHaveLength(1)
    expect(marks(view).map((mark) => mark.attributes('aria-label')!.split(':')[0])).toEqual(['Alfa', 'Gamma', 'Beta'])
    expect(marks(view)[0].attributes('aria-label')).toBe(`Alfa: ${formatNumber(10)}, ${formatNumber(20)}`)
    expect(view.attributes('role')).toBe('group')
  })

  it('un punto sin etiqueta usa su id', () => {
    expect(marks(scatter({ points: [{ id: 'sin-nombre', x: 1, y: 1 }] }))[0].attributes('aria-label')).toContain('sin-nombre')
  })

  it('los ejes muestran cifras tabulares', () => {
    const view = scatter()
    expect(view.findAll('.chart-label.n-num').length).toBeGreaterThan(4)
  })

  it('el clic, Enter y Espacio emiten el id y las flechas mueven el foco', async () => {
    const view = scatter({}, { attachTo: document.body })
    await marks(view)[2].trigger('click')
    await marks(view)[0].trigger('keydown', { key: 'Enter' })
    await marks(view)[1].trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toEqual([['b'], ['a'], ['c']])
    await marks(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(marks(view)[1].element)
    view.unmount()
  })

  it('el foco muestra el tooltip con x, y y tamaño, y Escape o salir lo cierran', async () => {
    const view = scatter()
    await marks(view)[0].trigger('focus')
    const tip = view.find('.chart-tip')
    expect(tip.text()).toContain('Alfa')
    expect(tip.text()).toContain('Eje horizontal')
    expect(tip.text()).toContain('Tamaño')
    expect(tip.find('.n-num').exists()).toBe(true)
    await marks(view)[0].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await marks(view)[1].trigger('focus')
    expect(view.find('.chart-tip').text()).not.toContain('Tamaño')
    await marks(view)[1].trigger('blur')
    await marks(view)[1].trigger('pointerenter')
    expect(view.find('.chart-tip').exists()).toBe(true)
    await marks(view)[1].trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    const custom = mount(NebulaScatterChart, {
      props: { points, ariaLabel: 'x' },
      slots: { tooltip: '<template #tooltip="{ id }"><i class="mine">{{ id }}</i></template>' },
    })
    await custom.findAll('[role="button"]')[0].trigger('focus')
    expect(custom.find('.mine').text()).toBe('a')
  })

  it('la tabla oculta lista los puntos y permite elegir', async () => {
    const view = scatter({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Item', 'Horizontal axis', 'Vertical axis', 'Size'])
    expect(view.findAll('tbody tr')).toHaveLength(3)
    expect(view.findAll('tbody tr')[1].findAll('td')[2].text()).toBe('')
    await view.findAll('tbody button')[0].trigger('click')
    expect(view.emitted('select')).toEqual([['a']])
  })

  it('formatea con la región', () => {
    const view = scatter({ region: 'us', points: [{ id: 'a', x: 1234.5, y: 2 }] })
    expect(view.find('tbody td').text()).toBe(formatNumber(1234.5, {}, { region: 'us' }))
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaScatterChart)
  })
})
