import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaGaugeChart from '../src/components/NebulaGaugeChart.vue'
import { NebulaGaugeChart as Exported } from '../src/index'
import { icons, registerIcons } from '../src/icons'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const thresholds = [
  { upTo: 40, label: 'Crítico', status: 'vencido' },
  { upTo: 70, label: 'Atención', status: 'por-vencer' },
  { upTo: 100, label: 'Bien', status: 'aprobado' },
]
const gauge = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaGaugeChart, { props: { value: 55, thresholds, ariaLabel: 'Avance', ...props }, ...options })

describe('NebulaGaugeChart', () => {
  it('dibuja un segmento por umbral con el color de su tono de estado', () => {
    const view = gauge()
    const colors = view.findAll('.segment').map((segment) => (segment.element as SVGElement).style.stroke)
    expect(colors).toEqual(['var(--error-ic)', 'var(--warning-ic)', 'var(--success-ic)'])
  })

  it('cada umbral muestra icono, texto y color y el activo se marca', () => {
    const view = gauge()
    const levels = view.findAll('.level')
    expect(levels).toHaveLength(3)
    expect(levels.every((level) => level.find('svg').exists() && level.text().length > 0)).toBe(true)
    expect(levels[0].text()).toContain('Vencido')
    expect(levels.map((level) => level.classes().includes('on'))).toEqual([false, true, false])
  })

  it('un sub-estado desconocido, sin estado o con color propio no lanza y muestra la etiqueta', () => {
    const view = gauge({
      thresholds: [
        { upTo: 30, label: 'Raro', status: 'no-existe' },
        { upTo: 60, label: 'Sin estado' },
        { upTo: 100, label: 'Propio', color: 'rgb(1 2 3)' },
      ],
    })
    expect(view.findAll('.level span').map((label) => label.text())).toEqual(['Raro', 'Sin estado', 'Propio'])
    const colors = view.findAll('.segment').map((segment) => (segment.element as SVGElement).style.stroke)
    expect(colors).toEqual([seriesColor(0), seriesColor(1), 'rgb(1 2 3)'])
    expect(view.findAll('.level small.status')).toHaveLength(0)
    expect(view.findAll('.level .swatch')).toHaveLength(3)
  })

  it('con ocho umbrales de colores distintos conserva cada color', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({ upTo: (index + 1) * 10, label: `T${index}`, color: `rgb(${index} 5 5)` }))
    const colors = gauge({ thresholds: many, max: 80, value: 5 })
      .findAll('.segment')
      .map((segment) => (segment.element as SVGElement).style.stroke)
    expect(colors).toEqual(many.map((threshold) => threshold.color))
  })

  it('anuncia valor, rango y meta en un role img', () => {
    const view = gauge({ target: 80 })
    const face = view.find('[role="img"]')
    expect(face.attributes('aria-label')).toBe(`Avance: ${formatNumber(55)} de ${formatNumber(0)} a ${formatNumber(100)}, meta ${formatNumber(80)}`)
    expect(view.find('.target').exists()).toBe(true)
    expect(view.find('.goal').text()).toContain(formatNumber(80))
    expect(gauge().find('[role="img"]').attributes('aria-label')).toBe(`Avance: ${formatNumber(55)} de ${formatNumber(0)} a ${formatNumber(100)}`)
    expect(gauge().find('.target').exists()).toBe(false)
  })

  it('recorta un valor fuera de rango y tolera min igual a max o valores no finitos', () => {
    expect(gauge({ value: 500 }).find('.reading').text()).toBe(formatNumber(100))
    expect(gauge({ value: -5 }).find('.reading').text()).toBe(formatNumber(0))
    expect(gauge({ value: Number.NaN }).find('.reading').text()).toBe(formatNumber(0))
    const flat = gauge({ min: 10, max: 10, value: 10, thresholds: [] })
    expect(flat.html()).not.toContain('NaN')
    expect(gauge({ min: Number.NaN, max: Number.NaN, target: 1000 }).html()).not.toContain('NaN')
    expect(gauge({ min: 50, max: 10, value: 20 }).html()).not.toContain('NaN')
  })

  it('la aguja y la meta quedan sobre el arco según su fracción', () => {
    const half = gauge({ value: 50, target: 50, thresholds: [] })
    const needle = half.find('.needle')
    expect(Number(needle.attributes('x1'))).toBeCloseTo(Number(needle.attributes('x2')))
    expect(Number(half.find('.target').attributes('x1'))).toBeCloseTo(120)
  })

  it('el slot center sustituye la lectura y recibe el valor recortado', () => {
    const view = gauge({ value: 500 }, { slots: { center: '<template #center="{ value }"><i class="mine">{{ value }}</i></template>' } })
    expect(view.find('.mine').text()).toBe('100')
    expect(view.find('.reading').exists()).toBe(false)
  })

  it('las cifras usan la clase tabular y la tabla lista los umbrales', () => {
    const view = gauge()
    expect(view.find('.reading').classes()).toContain('n-num')
    expect(view.findAll('tbody tr')).toHaveLength(3)
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Umbral', 'Rango'])
    expect(gauge({ thresholds: [] }).find('table').exists()).toBe(false)
  })

  it('el icono de estado sale del registro y se puede sustituir', () => {
    const original = icons['octagon-alert']
    expect(gauge().findAll('.level svg').length).toBe(3)
    registerIcons({})
    const Custom = { template: '<svg class="mine" />' }
    registerIcons({ 'octagon-alert': Custom })
    expect(gauge().find('.mine').exists()).toBe(true)
    if (original) registerIcons({ 'octagon-alert': original })
  })

  it('los textos salen del diccionario', () => {
    const en = gauge({ target: 1 }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(en.find('[role="img"]').attributes('aria-label')).toContain('from')
    expect(en.find('.goal').text()).toContain('Target')
    expect(en.findAll('thead th')[0].text()).toBe('Threshold')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaGaugeChart)
  })
})
