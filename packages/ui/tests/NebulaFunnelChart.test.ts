import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaFunnelChart from '../src/components/NebulaFunnelChart.vue'
import { NebulaFunnelChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const stages = [
  { id: 'visit', label: 'Visitas', value: 1000 },
  { id: 'lead', label: 'Prospectos', value: 500 },
  { id: 'deal', label: 'Ventas', value: 100 },
]
const funnel = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaFunnelChart, { props: { stages, ariaLabel: 'Embudo', ...props }, ...options })
const topWidth = (view: ReturnType<typeof funnel>, index: number) => {
  const points = view
    .findAll('polygon')
    [index].attributes('points')!
    .split(' ')
    .map((pair) => pair.split(',').map(Number))
  return points[1][0] - points[0][0]
}
const percent = (value: number) => formatNumber(value, { style: 'percent', maximumFractionDigits: 1 })

describe('NebulaFunnelChart', () => {
  it('sin etapas muestra el estado vacío', () => {
    const view = funnel({ stages: [] })
    expect(view.find('.chart-empty').exists()).toBe(true)
    expect(view.find('table').exists()).toBe(false)
  })

  it('el ancho de cada trapecio es proporcional al valor', () => {
    const view = funnel()
    expect([topWidth(view, 0), topWidth(view, 1), topWidth(view, 2)]).toEqual([100, 50, 10])
  })

  it('el borde inferior de cada etapa coincide con el ancho de la siguiente y la última es recta', () => {
    const view = funnel()
    const bottom = (index: number) => {
      const points = view
        .findAll('polygon')
        [index].attributes('points')!
        .split(' ')
        .map((pair) => pair.split(',').map(Number))
      return points[2][0] - points[3][0]
    }
    expect([bottom(0), bottom(1), bottom(2)]).toEqual([50, 10, 10])
  })

  it('muestra la conversión entre etapas y nada en la primera', () => {
    const view = funnel()
    const shares = view.findAll('.figures small').map((item) => item.text())
    expect(shares).toEqual([`Conversión${percent(0.5)}`, `Conversión${percent(0.2)}`])
    expect(view.findAll('.figures b').map((item) => item.text())).toEqual([formatNumber(1000), formatNumber(500), formatNumber(100)])
  })

  it('una etapa previa en cero no divide entre cero', () => {
    const view = funnel({
      stages: [
        { id: 'a', label: 'A', value: 0 },
        { id: 'b', label: 'B', value: 5 },
        { id: 'c', label: 'C', value: Number.NaN },
      ],
    })
    expect(view.html()).not.toContain('NaN')
    expect(view.html()).not.toContain('Infinity')
    expect(view.findAll('.figures small').map((item) => item.text())).toEqual([`Conversión${percent(0)}`])
    expect(view.findAll('.stage')[0].text()).toBe(`A${formatNumber(0)}`)
  })

  it('todas las etapas en cero no fallan', () => {
    const view = funnel({ stages: [{ id: 'a', label: 'A', value: 0 }] })
    expect(topWidth(view, 0)).toBe(0)
  })

  it('cada etapa acepta color propio y el resto cicla la paleta', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      id: `e${index}`,
      label: `E${index}`,
      value: 100 - index,
      color: index === 3 ? 'rgb(7 7 7)' : undefined,
    }))
    const fills = funnel({ stages: many })
      .findAll('polygon')
      .map((shape) => (shape.element as SVGElement).style.fill)
    expect(fills[3]).toBe('rgb(7 7 7)')
    expect(fills[0]).toBe(seriesColor(0))
    expect(new Set(fills).size).toBe(8)
  })

  it('cada etapa es un botón con nombre, cifras tabulares y una sola parada', () => {
    const view = funnel()
    const buttons = view.findAll('button.stage')
    expect(buttons.map((button) => button.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(buttons[1].text()).toBe(`Prospectos${formatNumber(500)}Conversión${percent(0.5)}`)
    expect(view.findAll('.figures .n-num').length).toBe(5)
    expect(view.attributes('role')).toBe('group')
  })

  it('el clic emite el id y las flechas mueven el foco', async () => {
    const view = funnel({}, { attachTo: document.body })
    const buttons = () => view.findAll('button.stage')
    await buttons()[2].trigger('click')
    expect(view.emitted('select')).toEqual([['deal']])
    await buttons()[0].trigger('keydown', { key: 'ArrowDown' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(buttons()[1].element)
    await buttons()[1].trigger('keydown', { key: 'ArrowUp' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(buttons()[0].element)
    view.unmount()
  })

  it('la tabla oculta lista etapas, valores y conversión con textos traducidos', () => {
    const view = funnel({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Stage', 'Value', 'Conversion'])
    expect(view.findAll('tbody tr')).toHaveLength(3)
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaFunnelChart)
  })
})
