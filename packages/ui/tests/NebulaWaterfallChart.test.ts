import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaWaterfallChart from '../src/components/NebulaWaterfallChart.vue'
import { NebulaWaterfallChart as Exported } from '../src/index'
import { icons, registerIcons } from '../src/icons'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const steps = [
  { id: 'start', label: 'Inicio', value: 100, kind: 'total' as const },
  { id: 'sales', label: 'Ventas', value: 60 },
  { id: 'cost', label: 'Costos', value: -30 },
  { id: 'end', label: 'Final', value: 130, kind: 'total' as const },
]
const chart = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaWaterfallChart, { props: { steps, ariaLabel: 'Flujo', ...props }, ...options })
const bars = (view: ReturnType<typeof chart>) => view.findAll('rect.bar')
const box = (bar: ReturnType<typeof bars>[number]) => ({ y: Number(bar.attributes('y')), height: Number(bar.attributes('height')) })
const signed = (value: number) => formatNumber(value, { signDisplay: 'exceptZero' })

describe('NebulaWaterfallChart', () => {
  it('sin pasos muestra el estado vacío', () => {
    const view = chart({ steps: [] })
    expect(view.find('.chart-empty').exists()).toBe(true)
    expect(view.find('table').exists()).toBe(false)
  })

  it('cada delta se apila sobre el acumulado y el total parte de cero', () => {
    const view = chart()
    const [start, sales, cost, end] = bars(view).map(box)
    expect(start.y).toBeCloseTo(sales.y + sales.height)
    expect(sales.y).toBeLessThan(start.y)
    expect(cost.y).toBeCloseTo(sales.y)
    expect(cost.height).toBeCloseTo(sales.height / 2)
    expect(end.y + end.height).toBeCloseTo(start.y + start.height)
    expect(end.height).toBeCloseTo((start.height * 130) / 100)
  })

  it('aumentos y disminuciones llevan icono, signo y tono, y el total no lleva icono', () => {
    const view = chart()
    expect(view.findAll('.mark-icon')).toHaveLength(2)
    expect(view.findAll('text.value').map((label) => label.text())).toEqual([formatNumber(100), signed(60), signed(-30), formatNumber(130)])
    const fills = bars(view).map((bar) => (bar.element as SVGElement).style.fill)
    expect(fills[1]).toBe('var(--success-ic)')
    expect(fills[2]).toBe('var(--error-ic)')
    expect(bars(view)[1].attributes('aria-label')).toBe(`Ventas: Aumento ${signed(60)}`)
    expect(bars(view)[2].attributes('aria-label')).toBe(`Costos: Disminución ${signed(-30)}`)
    expect(bars(view)[0].attributes('aria-label')).toBe(`Inicio: Total ${formatNumber(100)}`)
  })

  it('un delta en cero y valores no finitos no lanzan ni pintan NaN', () => {
    const view = chart({
      steps: [
        { id: 'a', label: 'A', value: 0 },
        { id: 'b', label: 'B', value: Number.NaN },
        { id: 'c', label: 'C', value: 5 },
      ],
    })
    expect(view.html()).not.toContain('NaN')
    expect(view.findAll('.mark-icon')).toHaveLength(1)
    expect(bars(view)[0].attributes('aria-label')).toBe(`A: ${formatNumber(0)}`)
  })

  it('con acumulado negativo las barras caen bajo el cero', () => {
    const view = chart({
      steps: [
        { id: 'a', label: 'A', value: -50 },
        { id: 'b', label: 'B', value: -10 },
      ],
    })
    const [first, second] = bars(view).map(box)
    expect(second.y).toBeCloseTo(first.y + first.height)
  })

  it('cada paso acepta su color y el icono sigue el tono', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({ id: `p${index}`, label: `P${index}`, value: index + 1, color: `rgb(${index} 3 3)` }))
    const view = chart({ steps: many })
    expect(bars(view).map((bar) => (bar.element as SVGElement).style.fill)).toEqual(many.map((step) => step.color))
    expect(view.findAll('.mark-icon').every((icon) => (icon.element as SVGElement).style.color.startsWith('rgb('))).toBe(true)
  })

  it('un total sin color usa la paleta', () => {
    expect((bars(chart())[0].element as SVGElement).style.fill).toBe('var(--link)')
  })

  it('los iconos salen del registro: vacío o sustituido', () => {
    const original = { up: icons.up, arrowdown: icons.arrowdown }
    registerIcons({})
    expect(chart().findAll('.mark-icon svg').length).toBe(2)
    registerIcons({ up: { template: '<svg class="mine-up" />' } })
    expect(chart().find('.mine-up').exists()).toBe(true)
    registerIcons(original)
  })

  it('una sola parada de tabulación, Enter, Espacio y clic emiten el id y las flechas recorren', async () => {
    const view = chart({}, { attachTo: document.body })
    expect(bars(view).map((bar) => bar.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    await bars(view)[1].trigger('click')
    await bars(view)[2].trigger('keydown', { key: 'Enter' })
    await bars(view)[3].trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toEqual([['sales'], ['cost'], ['end']])
    await bars(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(bars(view)[1].element)
    expect(view.attributes('role')).toBe('group')
    expect(view.find('svg').attributes('role')).toBeUndefined()
    view.unmount()
  })

  it('la tabla oculta ofrece la misma selección', async () => {
    const view = chart()
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Paso', 'Valor', 'Total'])
    await view.findAll('table button')[4].trigger('click')
    expect(view.emitted('select')?.[0]).toEqual(['cost'])
    expect(view.findAll('tbody tr')[3].findAll('td')[1].text()).toBe(formatNumber(130))
  })

  it('las etiquetas usan cifras tabulares, la región y el idioma', () => {
    const view = chart({ region: 'us' }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('text.value').every((label) => label.classes().includes('n-num'))).toBe(true)
    expect(bars(view)[1].attributes('aria-label')).toBe(`Ventas: Increase ${formatNumber(60, { signDisplay: 'exceptZero' }, { region: 'us' })}`)
    expect(view.findAll('thead th')[0].text()).toBe('Step')
  })

  it('con muchos pasos omite etiquetas de eje y reserva ancho', () => {
    const many = Array.from({ length: 30 }, (_, index) => ({ id: `s${index}`, label: `S${index}`, value: 1 }))
    const view = chart({ steps: many })
    expect(view.findAll('text.chart-label:not(.n-num)').length).toBeLessThan(60)
    expect(view.find('.chart-plot').attributes('style')).toContain('min-width')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaWaterfallChart)
  })

  describe('ver datos', () => {
    it('sin la prop no hay botón y la tabla sigue oculta', () => {
      const view = chart()
      expect(view.find('.data > button').exists()).toBe(false)
      expect(view.find('.sr-only table').exists()).toBe(true)
    })

    it('el botón muestra y oculta una tabla visible desde la que también se elige', async () => {
      const view = chart({ dataToggle: true })
      const toggle = view.find('.data > button')
      expect(toggle.text()).toBe('Ver datos')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      await toggle.trigger('click')
      expect(toggle.text()).toBe('Ocultar datos')
      expect(view.find('.sr-only table').exists()).toBe(false)
      const buttons = view.findAll('table button')
      expect(buttons[0].attributes('tabindex')).toBe('0')
      await buttons[4].trigger('click')
      expect(view.emitted('select')?.[0]).toEqual(['cost'])
      await toggle.trigger('click')
      expect(view.find('.sr-only table').exists()).toBe(true)
    })

    it('el texto sale del diccionario', () => {
      const en = chart({ dataToggle: true }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
      expect(en.find('.data > button').text()).toBe('View data')
    })
  })
})
