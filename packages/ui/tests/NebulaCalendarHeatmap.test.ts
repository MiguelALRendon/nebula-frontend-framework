import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaCalendarHeatmap from '../src/components/NebulaCalendarHeatmap.vue'
import { NebulaCalendarHeatmap as Exported } from '../src/index'
import { rampColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatDate, formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const days = [
  { date: '2025-01-01', value: 2 },
  { date: '2025-01-02', value: 10 },
  { date: '2025-03-15', value: 6 },
]
const calendar = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaCalendarHeatmap, { props: { year: 2025, days, ariaLabel: 'Actividad', ...props }, ...options })
const cells = (view: ReturnType<typeof calendar>) => view.findAll('rect.cell')
const cellOf = (view: ReturnType<typeof calendar>, date: string) => cells(view).find((cell) => cell.attributes('data-mark') === `d${date}`)!
const fillOf = (view: ReturnType<typeof calendar>, date: string) => (cellOf(view, date).element as SVGElement).style.fill

describe('NebulaCalendarHeatmap', () => {
  it('un año no válido muestra el estado vacío', () => {
    for (const year of [Number.NaN, 0, 12.5, 99999]) {
      const view = calendar({ year })
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('svg').exists()).toBe(false)
    }
  })

  it('2024 tiene 366 celdas y 2025 tiene 365', () => {
    expect(cells(calendar({ year: 2024, days: [] }))).toHaveLength(366)
    expect(cells(calendar())).toHaveLength(365)
    expect(cellOf(calendar({ year: 2024, days: [] }), '2024-02-29').exists()).toBe(true)
    expect(cells(calendar()).some((cell) => cell.attributes('data-mark') === 'd2025-02-29')).toBe(false)
  })

  it('ignora fechas inválidas, de otro año, duplicadas y valores no finitos', () => {
    const view = calendar({
      days: [
        { date: '2025-02-29', value: 5 },
        { date: '2024-12-31', value: 5 },
        { date: '2025-13-01', value: 5 },
        { date: 'ayer', value: 5 },
        { date: '2025-05-05', value: Number.NaN },
        { date: '2025-06-06', value: 4 },
        { date: '2025-06-06', value: 99 },
        null,
      ],
    })
    expect(cells(view)).toHaveLength(365)
    expect(view.findAll('rect.cell:not(.blank)')).toHaveLength(1)
    expect(cellOf(view, '2025-06-06').attributes('aria-label')).toContain(formatNumber(4))
    expect(calendar({ days: undefined as never }).findAll('rect.cell:not(.blank)')).toHaveLength(0)
  })

  it('la intensidad sale de la rampa y todos iguales no dividen entre cero', () => {
    const view = calendar()
    expect(fillOf(view, '2025-01-02')).toBe(rampColor(1))
    expect(fillOf(view, '2025-01-01')).toBe(rampColor(0))
    expect(fillOf(view, '2025-03-15')).toBe(rampColor(0.5))
    expect(fillOf(view, '2025-04-01')).toBe('transparent')
    const same = calendar({
      days: [
        { date: '2025-01-01', value: 3 },
        { date: '2025-01-02', value: 3 },
      ],
    })
    expect(fillOf(same, '2025-01-01')).toBe(rampColor(1))
    expect(same.html()).not.toContain('NaN')
  })

  it('cada día acepta su color y 8 colores propios se conservan', () => {
    const colored = Array.from({ length: 8 }, (_, index) => ({ date: `2025-02-0${index + 1}`, value: index, color: `rgb(${index} 9 9)` }))
    const view = calendar({ days: [...colored, { date: '2025-02-10', value: 1, color: '  ' }] })
    const fills = colored.map((day) => fillOf(view, day.date))
    expect(new Set(fills).size).toBe(8)
    expect(fills[3]).toBe('rgb(3 9 9)')
    expect(fillOf(view, '2025-02-10')).toBe(rampColor(1 / 7))
  })

  it('el primer día de la semana sale de la región: lunes en mx y domingo en us', () => {
    const y = (view: ReturnType<typeof calendar>) => Number(cellOf(view, '2025-01-01').attributes('y'))
    const mx = calendar({ region: 'mx' })
    const us = calendar({ region: 'us' })
    expect(y(us)).toBe(y(mx) + 28)
    const labels = (view: ReturnType<typeof calendar>) =>
      view
        .findAll('text.chart-label')
        .filter((text) => text.attributes('text-anchor') === 'end')
        .map((text) => text.text())
    expect(labels(mx)[0]).toBe(formatDate(new Date(2021, 0, 4, 12), { weekday: 'short' }, { region: 'mx' }))
    expect(labels(us)[0]).toBe(formatDate(new Date(2021, 0, 3, 12), { weekday: 'short' }, { region: 'us' }))
    expect(labels(mx)).toHaveLength(7)
  })

  it('los meses salen con el formato de la región', () => {
    const view = calendar({ region: 'us' })
    const months = view.findAll('text.chart-label').filter((text) => text.attributes('text-anchor') === 'start')
    expect(months).toHaveLength(12)
    expect(months[0].text()).toBe(formatDate('2025-01-01', { month: 'short' }, { region: 'us' }))
  })

  it('los 365 días son botones pero solo hay una parada de tabulación', () => {
    const view = calendar()
    expect(cells(view).every((cell) => cell.attributes('role') === 'button')).toBe(true)
    expect(cells(view).filter((cell) => cell.attributes('tabindex') === '0')).toHaveLength(1)
    expect(view.attributes('role')).toBe('group')
    expect(cellOf(view, '2025-01-02').attributes('aria-label')).toBe(
      `${formatDate('2025-01-02', { day: 'numeric', month: 'short', year: 'numeric' })}: ${formatNumber(10)}`,
    )
    expect(cellOf(view, '2025-04-01').attributes('aria-label')).toContain('Sin datos')
  })

  it('arriba y abajo mueven un día y izquierda y derecha una semana', async () => {
    const view = calendar({}, { attachTo: document.body })
    const press = async (date: string, key: string) => {
      await cellOf(view, date).trigger('focus')
      await cellOf(view, date).trigger('keydown', { key })
      await view.vm.$nextTick()
      return document.activeElement?.getAttribute('data-mark')
    }
    expect(await press('2025-01-10', 'ArrowDown')).toBe('d2025-01-11')
    expect(await press('2025-01-11', 'ArrowRight')).toBe('d2025-01-18')
    expect(await press('2025-01-18', 'ArrowLeft')).toBe('d2025-01-11')
    expect(await press('2025-01-11', 'ArrowUp')).toBe('d2025-01-10')
    expect(await press('2025-01-10', 'End')).toBe('d2025-12-31')
    expect(await press('2025-12-31', 'Home')).toBe('d2025-01-01')
    view.unmount()
  })

  it('el clic, Enter y Espacio emiten la fecha', async () => {
    const view = calendar()
    await cellOf(view, '2025-01-02').trigger('click')
    await cellOf(view, '2025-01-02').trigger('keydown', { key: 'Enter' })
    await cellOf(view, '2025-03-15').trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toEqual([['2025-01-02'], ['2025-01-02'], ['2025-03-15']])
  })

  it('el foco muestra la fecha y el valor en el formato regional y Escape lo cierra', async () => {
    const view = calendar({ region: 'us' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cellOf(view, '2025-01-02').trigger('focus')
    const tip = view.find('.chart-tip')
    expect(tip.text()).toContain(formatDate('2025-01-02', { day: 'numeric', month: 'short', year: 'numeric' }, { region: 'us' }))
    expect(tip.find('.n-num').text()).toBe(formatNumber(10, {}, { region: 'us' }))
    await cellOf(view, '2025-01-02').trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cellOf(view, '2025-04-01').trigger('pointerenter')
    expect(view.find('.chart-tip').text()).toContain('Sin datos')
    await cellOf(view, '2025-04-01').trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cellOf(view, '2025-04-01').trigger('focus')
    await cellOf(view, '2025-04-01').trigger('blur')
    expect(view.find('.chart-tip').exists()).toBe(false)
    const custom = mount(NebulaCalendarHeatmap, {
      props: { year: 2025, days, ariaLabel: 'x' },
      slots: { tooltip: '<template #tooltip="{ date }"><i class="mine">{{ date }}</i></template>' },
    })
    await custom.findAll('rect.cell')[0].trigger('focus')
    expect(custom.find('.mine').text()).toBe('2025-01-01')
  })

  it('la tabla oculta lista solo los días con dato y permite elegir', async () => {
    const view = calendar({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Date', 'Value'])
    expect(view.findAll('tbody tr')).toHaveLength(3)
    await view.findAll('tbody button')[2].trigger('click')
    expect(view.emitted('select')).toEqual([['2025-03-15']])
    expect(calendar({ days: [] }).find('table').exists()).toBe(false)
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaCalendarHeatmap)
  })
})
