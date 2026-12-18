import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaComboChart from '../src/components/NebulaComboChart.vue'
import { NebulaComboChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { CHART_MARGIN, chartWidth } from '../src/utils/chartScale'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const categories = ['Ene', 'Feb', 'Mar']
const bars = [
  { id: 'v', label: 'Ventas', values: [1000, 2000, 1500] },
  { id: 'c', label: 'Costos', values: [400, 800, 600] },
]
const line = { id: 'm', label: 'Margen', values: [0.1, 0.25, 0.2] }
const chart = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaComboChart, { props: { categories, bars, line, ariaLabel: 'Ventas y margen', ...props }, ...options })
const zones = (view: ReturnType<typeof chart>) => view.findAll('[role="button"]')

describe('NebulaComboChart', () => {
  it('con entradas vacías muestra el estado vacío', () => {
    expect(chart({ categories: [] }).find('.chart-empty').exists()).toBe(true)
    expect(
      chart({ bars: [], hiddenIds: ['m'] })
        .find('.chart-empty')
        .exists(),
    ).toBe(true)
  })

  it('dibuja una barra por serie y categoría, una polilínea y dos ejes con escalas distintas', () => {
    const view = chart()
    expect(view.findAll('rect.bar')).toHaveLength(6)
    expect(view.findAll('polyline')).toHaveLength(1)
    const left = view.findAll('.axis.primary text').map((label) => label.text())
    const right = view.findAll('.axis.secondary text').map((label) => label.text())
    expect(left.at(-1)).toBe(formatNumber(2000))
    expect(right.at(-1)).toBe(formatNumber(0.25))
    expect(left).not.toEqual(right)
  })

  it('las barras parten del cero también con negativos', () => {
    const view = chart({ bars: [{ id: 'v', label: 'V', values: [-5, 10, Number.NaN] }] })
    expect(view.findAll('rect.bar')).toHaveLength(2)
    expect(view.html()).not.toContain('NaN')
  })

  it('ocultar la línea o las barras quita su eje', () => {
    const noLine = chart({ hiddenIds: ['m'] })
    expect(noLine.find('polyline').exists()).toBe(false)
    expect(noLine.find('.axis.secondary').exists()).toBe(false)
    const noBars = chart({ hiddenIds: ['v', 'c'] })
    expect(noBars.findAll('rect.bar')).toHaveLength(0)
    expect(noBars.find('polyline').exists()).toBe(true)
  })

  it('un hueco en la línea la parte en tramos', () => {
    const view = chart({ line: { id: 'm', label: 'M', values: [1, Number.NaN, 3] } })
    expect(view.findAll('polyline')).toHaveLength(2)
  })

  it('colores por serie y por punto', () => {
    const many = Array.from({ length: 7 }, (_, index) => ({
      id: `b${index}`,
      label: `B${index}`,
      values: [1, 2],
      color: index === 0 ? 'rgb(9 9 9)' : undefined,
    }))
    const view = chart({
      categories: ['a', 'b'],
      bars: many,
      line: { id: 'l', label: 'L', values: [1, 2], color: 'rgb(1 2 3)', pointColors: ['rgb(4 5 6)', 'rgb(7 8 9)'] },
    })
    const fills = view.findAll('rect.bar').map((bar) => (bar.element as SVGElement).style.fill)
    expect(fills[0]).toBe('rgb(9 9 9)')
    expect(new Set(fills).size).toBe(7)
    expect((view.find('polyline').element as SVGElement).style.stroke).toBe('rgb(1 2 3)')
    expect(view.findAll('circle').map((dot) => (dot.element as SVGElement).style.fill)).toEqual(['rgb(4 5 6)', 'rgb(7 8 9)'])
    const plain = chart()
    expect((plain.find('polyline').element as SVGElement).style.stroke).toBe(seriesColor(2))
  })

  it('puntero y teclado mueven el cursor y el tooltip lista barras y línea', async () => {
    const view = chart({}, { attachTo: document.body })
    const width = chartWidth(3)
    view.find('svg').element.getBoundingClientRect = () => ({ left: 0, width, top: 0, height: 240, right: width, bottom: 240, x: 0, y: 0, toJSON: () => ({}) })
    await view.find('svg').trigger('pointermove', { clientX: CHART_MARGIN.left + 5 })
    expect(view.find('.chart-tip strong').text()).toBe('Ene')
    expect(view.findAll('.chart-tip .n-num').map((item) => item.text())).toEqual([formatNumber(1000), formatNumber(400), formatNumber(0.1)])
    expect(view.emitted('cursor')?.at(-1)).toEqual([0])
    await zones(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(view.find('.chart-tip strong').text()).toBe('Feb')
    await zones(view)[1].trigger('keydown', { key: 'Enter' })
    await view.find('svg').trigger('pointerleave')
    expect(view.find('.chart-tip strong').text()).toBe('Feb')
    await zones(view)[1].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    view.unmount()
  })

  it('el slot tooltip recibe índice y elementos', async () => {
    const view = chart({}, { slots: { tooltip: '<template #tooltip="{ index, items }"><em>{{ index }}:{{ items.length }}</em></template>' } })
    await zones(view)[2].trigger('click')
    expect(view.find('.chart-tip em').text()).toBe('2:3')
  })

  it('declara grupo, botones con nombre y tabla de datos con todas las series', () => {
    const view = chart()
    expect(view.attributes('role')).toBe('group')
    expect(zones(view).map((zone) => zone.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(zones(view)[0].attributes('aria-label')).toBe(`Ene: Ventas ${formatNumber(1000)}, Costos ${formatNumber(400)}, Margen ${formatNumber(0.1)}`)
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Categoría', 'Ventas', 'Costos', 'Margen'])
  })

  it('con la línea oculta la tabla omite su columna', () => {
    expect(chart({ hiddenIds: ['m'] }).findAll('thead th')).toHaveLength(3)
  })

  it('los textos salen del diccionario y el ancho crece con las categorías', () => {
    const en = chart({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(en.find('th').text()).toBe('Category')
    const many = Array.from({ length: 40 }, (_, index) => `C${index}`)
    const wide = chart({
      categories: many,
      bars: [{ id: 'v', label: 'V', values: many.map(() => 1) }],
      line: { id: 'l', label: 'L', values: many.map(() => 1) },
    })
    expect(wide.find('.chart-plot').attributes('style')).toContain(`min-width: ${chartWidth(40)}px`)
    expect(wide.findAll('text.chart-label:not(.n-num)').length).toBeLessThan(40)
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaComboChart)
  })
})
