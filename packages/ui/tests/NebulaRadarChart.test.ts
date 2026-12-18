import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaRadarChart from '../src/components/NebulaRadarChart.vue'
import { NebulaRadarChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const axes = ['Calidad', 'Precio', 'Soporte', 'Rapidez', 'Diseño']
const series = [
  { id: 'a', label: 'Producto A', values: [8, 6, 7, 9, 5] },
  { id: 'b', label: 'Producto B', values: [5, 9, 6, 4, 8] },
]
const radar = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaRadarChart, { props: { axes, series, ariaLabel: 'Comparativo', ...props }, ...options })
const marks = (view: ReturnType<typeof radar>) => view.findAll('[role="button"]')
const pointsOf = (view: ReturnType<typeof radar>, index: number) =>
  view
    .findAll('polygon.area')
    [index].attributes('points')!
    .split(' ')
    .map((pair) => pair.split(',').map(Number))
const reach = ([x, y]: number[]) => Math.hypot(x - 180, y - 180)

describe('NebulaRadarChart', () => {
  it('sin ejes, sin series o sin arreglo muestra el estado vacío', () => {
    for (const props of [{ axes: [] }, { series: [] }, { series: [{ id: 'a', label: 'A', values: [] }], hiddenIds: ['a'] }]) {
      const view = radar(props)
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('svg').exists()).toBe(false)
    }
  })

  it('con menos de 3 ejes avisa que faltan ejes', () => {
    const view = radar({ axes: ['A', 'B'] })
    expect(view.find('.chart-empty').text()).toBe('Se necesitan al menos 3 ejes')
    expect(view.find('table').exists()).toBe(false)
  })

  it('el polígono tiene tantos vértices como ejes y los anillos son 4', () => {
    const view = radar()
    expect(view.findAll('polygon.area')).toHaveLength(2)
    expect(pointsOf(view, 0)).toHaveLength(5)
    expect(view.findAll('polygon.ring')).toHaveLength(4)
    expect(view.findAll('line.chart-grid')).toHaveLength(5)
    expect(marks(view)).toHaveLength(10)
  })

  it('max fija la escala y recorta lo que la excede', () => {
    const view = radar({ max: 10 })
    expect(reach(pointsOf(view, 0)[3])).toBeCloseTo(110 * 0.9, 5)
    expect(reach(pointsOf(radar({ max: 4 }), 0)[0])).toBeCloseTo(110, 5)
    const auto = radar()
    expect(reach(pointsOf(auto, 0)[3])).toBeCloseTo(110, 5)
    expect(reach(pointsOf(auto, 1)[1])).toBeCloseTo(110, 5)
  })

  it('valores no finitos, negativos o ausentes cuentan como cero y no producen NaN', () => {
    const view = radar({ series: [{ id: 'a', label: 'A', values: [Number.NaN, -3, Number.POSITIVE_INFINITY] }], max: 0 })
    expect(view.html()).not.toContain('NaN')
    expect(reach(pointsOf(view, 0)[0])).toBeCloseTo(0, 5)
    expect(marks(view)[0].attributes('aria-label')).toBe('A, Calidad: Sin datos')
    const allZero = radar({ series: [{ id: 'a', label: 'A', values: [0, 0, 0] }] })
    expect(allZero.html()).not.toContain('NaN')
  })

  it('ocultar una serie la quita y las demás conservan su color', () => {
    const view = radar({ hiddenIds: ['a'] })
    expect(view.findAll('polygon.area')).toHaveLength(1)
    expect((view.find('polygon.area').element as SVGElement).style.stroke).toBe(seriesColor(1))
  })

  it('cada serie y cada punto aceptan color propio y 8 series dan 8 colores', () => {
    const eight = Array.from({ length: 8 }, (_, index) => ({ id: `s${index}`, label: `S${index}`, values: [1, 2, 3], color: undefined }))
    const view = radar({ axes: axes.slice(0, 3), series: eight })
    const strokes = view.findAll('polygon.area').map((area) => (area.element as SVGElement).style.stroke)
    expect(new Set(strokes).size).toBe(8)
    const custom = radar({
      series: [{ id: 'a', label: 'A', values: [1, 2, 3, 4, 5], color: 'rgb(1 1 1)', pointColors: ['rgb(9 9 9)'] }],
    })
    expect((custom.find('polygon.area').element as SVGElement).style.stroke).toBe('rgb(1 1 1)')
    const dots = custom.findAll('circle.dot').map((dot) => (dot.element as SVGElement).style.fill)
    expect(dots[0]).toBe('rgb(9 9 9)')
    expect(dots[1]).toBe('rgb(1 1 1)')
  })

  it('cada vértice es un botón con nombre y hay una sola parada de tabulación', () => {
    const view = radar()
    expect(marks(view).filter((mark) => mark.attributes('tabindex') === '0')).toHaveLength(1)
    expect(marks(view)[1].attributes('aria-label')).toBe(`Producto A, Precio: ${formatNumber(6)}`)
    expect(view.attributes('role')).toBe('group')
  })

  it('el clic, Enter y Espacio emiten serie y eje, y las flechas mueven el foco', async () => {
    const view = radar({}, { attachTo: document.body })
    await marks(view)[6].trigger('click')
    await marks(view)[2].trigger('keydown', { key: 'Enter' })
    await marks(view)[3].trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toEqual([[{ seriesId: 'b', axis: 1 }], [{ seriesId: 'a', axis: 2 }], [{ seriesId: 'a', axis: 3 }]])
    await marks(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(marks(view)[1].element)
    view.unmount()
  })

  it('el foco muestra el tooltip con un valor por serie y Escape o salir lo cierran', async () => {
    const view = radar()
    await marks(view)[1].trigger('focus')
    const tip = view.find('.chart-tip')
    expect(tip.text()).toContain('Precio')
    expect(tip.text()).toContain(formatNumber(6))
    expect(tip.text()).toContain(formatNumber(9))
    expect(tip.find('.n-num').exists()).toBe(true)
    await marks(view)[1].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await marks(view)[2].trigger('pointerenter')
    expect(view.find('.chart-tip').exists()).toBe(true)
    await marks(view)[2].trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    await marks(view)[2].trigger('focus')
    await marks(view)[2].trigger('blur')
    expect(view.find('.chart-tip').exists()).toBe(false)
    const hole = radar({ series: [{ id: 'a', label: 'A', values: [1] }] })
    await hole.findAll('[role="button"]')[2].trigger('focus')
    expect(hole.find('.chart-tip').exists()).toBe(true)
    const custom = mount(NebulaRadarChart, {
      props: { axes, series, ariaLabel: 'x' },
      slots: { tooltip: '<template #tooltip="{ axis }"><i class="mine">{{ axis }}</i></template>' },
    })
    await custom.findAll('[role="button"]')[1].trigger('focus')
    expect(custom.find('.mine').text()).toBe('1')
  })

  it('la tabla oculta lista ejes y series y permite elegir', async () => {
    const view = radar({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Axis', 'Producto A', 'Producto B'])
    expect(view.findAll('tbody tr')).toHaveLength(5)
    await view.findAll('tbody button')[3].trigger('click')
    expect(view.emitted('select')).toEqual([[{ seriesId: 'b', axis: 1 }]])
  })

  it('formatea con la región', async () => {
    const view = radar({ region: 'us', series: [{ id: 'a', label: 'A', values: [1234.5, 1, 1, 1, 1] }] })
    expect(view.find('tbody td').text()).toBe(formatNumber(1234.5, {}, { region: 'us' }))
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaRadarChart)
  })
})
