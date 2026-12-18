import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaHorizontalBarChart from '../src/components/NebulaHorizontalBarChart.vue'
import { NebulaHorizontalBarChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber, registerRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const items = [
  { id: 'a', label: 'Norte', value: 30 },
  { id: 'b', label: 'Sur', value: 90 },
  { id: 'c', label: 'Este', value: 30 },
  { id: 'd', label: 'Oeste', value: 60 },
]
const chart = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaHorizontalBarChart, { props: { items, ariaLabel: 'Ranking', ...props }, ...options })
const labels = (view: ReturnType<typeof chart>) => view.findAll('.row .label').map((label) => label.text())

describe('NebulaHorizontalBarChart', () => {
  it('sin elementos muestra el estado vacío', () => {
    const view = chart({ items: [] })
    expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
    expect(view.find('table').exists()).toBe(false)
  })

  it('sin orden conserva el de entrada', () => {
    expect(labels(chart())).toEqual(['Norte', 'Sur', 'Este', 'Oeste'])
  })

  it('desc y asc ordenan y los empates conservan el orden de entrada', () => {
    expect(labels(chart({ sort: 'desc' }))).toEqual(['Sur', 'Oeste', 'Norte', 'Este'])
    expect(labels(chart({ sort: 'asc' }))).toEqual(['Norte', 'Este', 'Oeste', 'Sur'])
  })

  it('ordenar no modifica los datos recibidos', () => {
    const input = items.map((item) => ({ ...item }))
    chart({ items: input, sort: 'desc' })
    expect(input.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('el ancho de cada barra es proporcional al mayor y los valores raros valen cero', () => {
    const view = chart({ items: [...items, { id: 'x', label: 'Mal', value: Number.NaN }, { id: 'y', label: 'Neg', value: -4 }] })
    const widths = view.findAll('.fill').map((fill) => (fill.element as HTMLElement).style.width)
    expect(widths).toEqual(['33.33333333333333%', '100%', '33.33333333333333%', '66.66666666666666%', '0%', '0%'])
    const zeros = chart({ items: [{ id: 'z', label: 'Cero', value: 0 }] })
    expect((zeros.find('.fill').element as HTMLElement).style.width).toBe('0%')
  })

  it('cada elemento acepta su propio color y los demás ciclan la paleta', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      id: `i${index}`,
      label: `E${index}`,
      value: index + 1,
      color: index % 2 ? `rgb(${index} 1 1)` : undefined,
    }))
    const colors = chart({ items: many })
      .findAll('.fill')
      .map((fill) => (fill.element as HTMLElement).style.background)
    expect(colors[1]).toBe('rgb(1 1 1)')
    expect(colors[0]).toBe(seriesColor(0))
    expect(new Set(colors).size).toBe(8)
  })

  it('cada fila es un botón nativo con nombre y una sola parada de tabulación', () => {
    const view = chart()
    const rows = view.findAll('button.row')
    expect(rows).toHaveLength(4)
    expect(rows.map((row) => row.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    expect(rows[1].text()).toBe(`Sur${formatNumber(90)}`)
    expect(view.attributes('role')).toBe('group')
    expect(view.find('.value').classes()).toContain('n-num')
  })

  it('clic emite el id y las flechas mueven el foco con Home y End', async () => {
    const view = chart({}, { attachTo: document.body })
    const rows = () => view.findAll('button.row')
    await rows()[2].trigger('click')
    expect(view.emitted('select')).toEqual([['c']])
    await rows()[0].trigger('keydown', { key: 'ArrowDown' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(rows()[1].element)
    await rows()[1].trigger('keydown', { key: 'End' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(rows()[3].element)
    await rows()[3].trigger('keydown', { key: 'ArrowUp' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(rows()[2].element)
    await rows()[2].trigger('keydown', { key: 'Home' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(rows()[0].element)
    await rows()[0].trigger('keydown', { key: 'a' })
    view.unmount()
  })

  it('formatea con la región indicada y expone una tabla de datos', () => {
    registerRegion({ id: 'barras-test', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
    const view = chart({ items: [{ id: 'a', label: 'A', value: 12345.5 }], region: 'barras-test' })
    expect(view.find('.value').text()).toBe(formatNumber(12345.5, {}, { region: 'barras-test' }))
    expect(view.find('table caption').text()).toBe('Ranking')
    expect(view.findAll('table tbody td').map((cell) => cell.text())).toEqual([formatNumber(12345.5, {}, { region: 'barras-test' })])
  })

  it('los textos propios están traducidos', () => {
    const en = chart({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(en.find('th').text()).toBe('Item')
    expect(en.find('.sr-only').text()).toContain('arrow keys')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaHorizontalBarChart)
  })
})
