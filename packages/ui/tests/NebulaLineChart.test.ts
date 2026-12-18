import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaLineChart from '../src/components/NebulaLineChart.vue'
import { NebulaLineChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { CHART_MARGIN, chartWidth } from '../src/utils/chartScale'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber, registerRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const categories = ['Ene', 'Feb', 'Mar', 'Abr']
const base = [
  { id: 'ventas', label: 'Ventas', values: [10, 20, 15, 30] },
  { id: 'margen', label: 'Margen', values: [1, 2, 1.5, 3], axis: 'secondary' as const },
]
type Props = Parameters<typeof mount<typeof NebulaLineChart>>[1]

const chart = (props: Record<string, unknown> = {}, options: Props = {}) =>
  mount(NebulaLineChart, { props: { categories, series: base, ariaLabel: 'Ventas', ...props }, ...options })
const zones = (view: ReturnType<typeof chart>) => view.findAll('[role="button"]')

function sized(view: ReturnType<typeof chart>) {
  const width = chartWidth(categories.length)
  view.find('svg').element.getBoundingClientRect = () => ({ left: 0, width, top: 0, height: 240, right: width, bottom: 240, x: 0, y: 0, toJSON: () => ({}) })
  return width
}

describe('NebulaLineChart', () => {
  it('con entradas vacías muestra el estado vacío sin lanzar', () => {
    for (const props of [{ categories: [] }, { series: [] }, { series: [{ id: 'a', label: 'A', values: [] }], categories: [] }]) {
      const view = chart(props)
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('svg').exists()).toBe(false)
      expect(view.find('table').exists()).toBe(false)
    }
  })

  it('con un solo dato dibuja el punto y no falla', async () => {
    const view = chart({ categories: ['Ene'], series: [{ id: 'a', label: 'A', values: [4] }] })
    expect(view.findAll('circle')).toHaveLength(1)
    expect(view.findAll('polyline')).toHaveLength(1)
    sized(view)
    await view.find('svg').trigger('pointermove', { clientX: 60 })
    expect(view.find('.chart-tip').exists()).toBe(true)
  })

  it('un NaN deja hueco y no pinta ese punto', () => {
    const view = chart({ series: [{ id: 'a', label: 'A', values: [1, Number.NaN, 3, 4] }] })
    expect(view.findAll('polyline')).toHaveLength(2)
    expect(view.findAll('circle')).toHaveLength(3)
    expect(view.find('polyline').attributes('points')).not.toContain('NaN')
  })

  it('dibuja una línea por serie y dos ejes con sus ticks', () => {
    const view = chart()
    expect(view.findAll('polyline')).toHaveLength(2)
    expect(view.findAll('.axis.primary text').length).toBeGreaterThan(1)
    expect(view.findAll('.axis.secondary text').length).toBeGreaterThan(1)
    expect(view.find('.axis.secondary text').attributes('text-anchor')).toBe('start')
    expect(view.find('.axis.primary text').attributes('text-anchor')).toBe('end')
  })

  it('una serie en hiddenIds no se dibuja ni su eje', () => {
    const view = chart({ hiddenIds: ['margen'] })
    expect(view.findAll('polyline')).toHaveLength(1)
    expect(view.find('.axis.secondary').exists()).toBe(false)
    const only = chart({ hiddenIds: ['ventas'] })
    expect(only.find('.axis.primary').exists()).toBe(false)
    expect(
      chart({ hiddenIds: ['ventas', 'margen'] })
        .find('.chart-empty')
        .exists(),
    ).toBe(true)
  })

  it('la zona de cada categoría es un botón con una sola parada de tabulación', () => {
    const view = chart()
    const marks = zones(view)
    expect(marks).toHaveLength(4)
    expect(marks.map((mark) => mark.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    expect(marks[1].attributes('aria-label')).toBe(`Feb: Ventas ${formatNumber(20)}, Margen ${formatNumber(2)}`)
    expect(view.find('svg').attributes('role')).toBeUndefined()
    expect(view.attributes('role')).toBe('group')
    expect(view.attributes('aria-label')).toBe('Ventas')
  })

  it('el puntero mueve el cursor, muestra el tooltip y lo emite', async () => {
    const view = chart()
    const width = sized(view)
    const zone = (width - CHART_MARGIN.left - CHART_MARGIN.right) / 4
    await view.find('svg').trigger('pointermove', { clientX: CHART_MARGIN.left + zone * 2.5 })
    expect(view.find('.chart-cursor').exists()).toBe(true)
    expect(view.find('.chart-tip strong').text()).toBe('Mar')
    expect(view.find('.chart-tip').text()).toContain(formatNumber(15))
    expect(view.emitted('cursor')?.at(-1)).toEqual([2])
    await view.find('svg').trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    expect(view.emitted('cursor')?.at(-1)).toEqual([null])
  })

  it('un puntero fuera del cuadro de la gráfica se ignora', async () => {
    const view = chart()
    await view.find('svg').trigger('pointermove', { clientX: 10 })
    expect(view.find('.chart-tip').exists()).toBe(false)
    sized(view)
    await view.find('svg').trigger('pointermove', { clientX: -500 })
    expect(view.find('.chart-tip strong').text()).toBe('Ene')
    await view.find('svg').trigger('pointermove', { clientX: 99999 })
    expect(view.find('.chart-tip strong').text()).toBe('Abr')
  })

  it('el teclado recorre los puntos, Home y End saltan y Escape lo oculta', async () => {
    const view = chart({}, { attachTo: document.body })
    await zones(view)[0].trigger('focus')
    expect(view.find('.chart-tip strong').text()).toBe('Ene')
    await zones(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(zones(view)[1].element)
    expect(view.find('.chart-tip strong').text()).toBe('Feb')
    expect(zones(view).map((mark) => mark.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
    await zones(view)[1].trigger('keydown', { key: 'End' })
    await view.vm.$nextTick()
    expect(view.find('.chart-tip strong').text()).toBe('Abr')
    await zones(view)[3].trigger('keydown', { key: 'ArrowRight' })
    expect(view.find('.chart-tip strong').text()).toBe('Abr')
    await zones(view)[3].trigger('keydown', { key: 'Home' })
    await view.vm.$nextTick()
    expect(view.find('.chart-tip strong').text()).toBe('Ene')
    await zones(view)[0].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await zones(view)[0].trigger('keydown', { key: 'x' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    view.unmount()
  })

  it('Enter, Espacio y clic fijan el cursor y lo sueltan al repetir', async () => {
    const view = chart()
    await zones(view)[2].trigger('keydown', { key: 'Enter' })
    expect(zones(view)[2].attributes('aria-pressed')).toBe('true')
    await view.find('svg').trigger('pointerleave')
    expect(view.find('.chart-tip strong').text()).toBe('Mar')
    await zones(view)[2].trigger('keydown', { key: ' ' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await zones(view)[1].trigger('click')
    expect(view.find('.chart-tip strong').text()).toBe('Feb')
    await zones(view)[1].trigger('blur')
    expect(view.find('.chart-tip strong').text()).toBe('Feb')
  })

  it('cambiar el número de categorías limpia el cursor fijado', async () => {
    const view = chart()
    await zones(view)[1].trigger('click')
    await view.setProps({ categories: ['Ene', 'Feb'], series: [{ id: 'a', label: 'A', values: [1, 2] }] })
    expect(view.find('.chart-tip').exists()).toBe(false)
  })

  it('el slot tooltip recibe el índice y los valores formateados', async () => {
    const view = chart(
      {},
      { slots: { tooltip: '<template #tooltip="{ index, items }"><em>{{ index }}|{{ items.map((item) => item.value).join(",") }}</em></template>' } },
    )
    await zones(view)[1].trigger('click')
    expect(view.find('.chart-tip em').text()).toBe(`1|${formatNumber(20)},${formatNumber(2)}`)
  })

  it('cada serie y cada punto aceptan su propio color', () => {
    const series = Array.from({ length: 8 }, (_, index) => ({
      id: `s${index}`,
      label: `S${index}`,
      values: [index, index + 1],
      color: index < 4 ? `rgb(${index} 0 0)` : undefined,
    }))
    const view = chart({ categories: ['a', 'b'], series })
    const strokes = view.findAll('polyline').map((line) => (line.element as SVGElement).style.stroke)
    expect(strokes.slice(0, 4)).toEqual(['rgb(0 0 0)', 'rgb(1 0 0)', 'rgb(2 0 0)', 'rgb(3 0 0)'])
    expect(strokes.slice(4)).toEqual([4, 5, 6, 7].map((index) => seriesColor(index)))
    expect(new Set(strokes).size).toBe(8)
  })

  it('12 puntos con color propio conservan cada color', () => {
    const pointColors = Array.from({ length: 12 }, (_, index) => `rgb(${index * 10} 0 0)`)
    const view = chart({
      categories: pointColors.map((_, index) => String(index)),
      series: [{ id: 'a', label: 'A', values: pointColors.map((_, index) => index), pointColors }],
    })
    expect(view.findAll('circle').map((dot) => (dot.element as SVGElement).style.fill)).toEqual(pointColors.map((color) => color))
  })

  it('ocultar una serie no cambia el color de las demás', () => {
    const three = [1, 2, 3].map((n) => ({ id: `s${n}`, label: `S${n}`, values: [n, n + 1] }))
    const view = chart({ categories: ['a', 'b'], series: three, hiddenIds: ['s1'] })
    expect((view.find('polyline').element as SVGElement).style.stroke).toBe(seriesColor(1))
  })

  it('las etiquetas de eje y del tooltip usan cifras tabulares y la región', async () => {
    registerRegion({ id: 'linea-test', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
    const view = chart({ region: 'linea-test', series: [{ id: 'a', label: 'A', values: [1000.5, 2000, 3000, 4000] }] })
    expect(view.findAll('.axis text').every((label) => label.classes().includes('n-num'))).toBe(true)
    await zones(view)[0].trigger('click')
    expect(view.find('.chart-tip').text()).toContain(formatNumber(1000.5, {}, { region: 'linea-test' }))
    for (const region of ['us', 'ca']) {
      const regional = chart({ region, series: [{ id: 'a', label: 'A', values: [1234.5, 2, 3, 4] }] })
      await zones(regional)[0].trigger('click')
      expect(regional.find('.chart-tip').text()).toContain(formatNumber(1234.5, {}, { region }))
    }
  })

  it('los textos propios salen del diccionario y caen a español sin proveedor', () => {
    const en = chart({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(en.find('.sr-only').text()).toBe('Use the arrow keys to move through the chart points')
    expect(en.find('th').text()).toBe('Category')
    expect(
      chart({ series: [] }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
        .find('.chart-empty')
        .text(),
    ).toBe('No data to display')
    expect(chart().find('th').text()).toBe('Categoría')
  })

  it('la tabla de datos hermana del svg lista cada categoría y serie visible', () => {
    const view = chart({ hiddenIds: ['margen'] })
    const table = view.find('table')
    expect(table.element.parentElement?.classList.contains('sr-only')).toBe(true)
    expect(table.find('caption').text()).toBe('Ventas')
    expect(table.findAll('thead th').map((cell) => cell.text())).toEqual(['Categoría', 'Ventas'])
    expect(table.findAll('tbody tr')).toHaveLength(4)
    expect(table.findAll('tbody tr')[2].findAll('td')[0].text()).toBe(formatNumber(15))
    expect(view.find('svg').element.contains(table.element)).toBe(false)
  })

  it('con muchas categorías se omiten etiquetas y la zona nunca baja de 24', () => {
    const many = Array.from({ length: 60 }, (_, index) => `C${index}`)
    const view = chart({ categories: many, series: [{ id: 'a', label: 'A', values: many.map((_, index) => index) }] })
    const zone = view.find('[role="button"]')
    expect(Number(zone.attributes('width'))).toBeGreaterThanOrEqual(24)
    expect(view.findAll('text.chart-label:not(.n-num)').length).toBeLessThan(60)
    expect(view.find('.chart-plot').attributes('style')).toContain(`min-width: ${chartWidth(60)}px`)
  })

  it('se exporta desde el índice del paquete', () => {
    expect(Exported).toBe(NebulaLineChart)
  })
})
