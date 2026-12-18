import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaBulletChart from '../src/components/NebulaBulletChart.vue'
import { NebulaBulletChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const ranges = [
  { upTo: 50, label: 'Malo', status: 'vencido' },
  { upTo: 80, label: 'Regular', status: 'por-vencer' },
  { upTo: 100, label: 'Bueno', status: 'aprobado' },
]
const bullet = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaBulletChart, { props: { value: 70, target: 90, ranges, label: 'Ingresos', ...props }, ...options })
const style = (selector: string, view: ReturnType<typeof bullet>) => (view.find(selector).element as HTMLElement).style

describe('NebulaBulletChart', () => {
  it('dibuja las bandas de los rangos con su tono de estado', () => {
    const view = bullet()
    const bands = view.findAll('.band').map((band) => (band.element as HTMLElement).style)
    expect(bands.map((band) => band.left)).toEqual(['0%', '50%', '80%'])
    expect(bands.map((band) => band.width)).toEqual(['50%', '30%', '20%'])
    expect(bands.map((band) => band.background)).toEqual(['var(--error-ic)', 'var(--warning-ic)', 'var(--success-ic)'])
  })

  it('la barra de valor y la marca de meta quedan en su proporción', () => {
    const view = bullet()
    expect(style('.reading', view).width).toBe('70%')
    expect(style('.goal', view).left).toBe('90%')
  })

  it('el valor y la meta fuera de los rangos amplían el dominio', () => {
    const view = bullet({ value: 200, target: 100 })
    expect(style('.reading', view).width).toBe('100%')
    expect(style('.goal', view).left).toBe('50%')
  })

  it('con negativos el dominio incluye el mínimo', () => {
    const view = bullet({ value: -50, target: 50, ranges: [] })
    expect(style('.reading', view).width).toBe('0%')
    expect(style('.goal', view).left).toBe('100%')
  })

  it('sin rangos, con ceros o no finitos no lanza ni pinta NaN', () => {
    for (const props of [{ ranges: [] }, { value: 0, target: 0, ranges: [] }, { value: Number.NaN, target: Number.POSITIVE_INFINITY }]) {
      const view = bullet(props)
      expect(view.html()).not.toContain('NaN')
      expect(view.find('.line').exists()).toBe(true)
    }
    expect(bullet({ ranges: [] }).find('.levels').exists()).toBe(false)
  })

  it('cada rango acepta color propio y con ocho rangos los conserva', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      upTo: (index + 1) * 10,
      label: `R${index}`,
      color: [2, 5, 6, 7].includes(index) ? `rgb(${index} 5 5)` : undefined,
    }))
    const backgrounds = bullet({ ranges: many })
      .findAll('.band')
      .map((band) => band.attributes('style') ?? '')
    expect(backgrounds[2]).toContain('rgb(2 5 5)')
    expect(backgrounds[0]).toContain(seriesColor(0))
    expect(new Set(backgrounds.map((entry) => entry.match(/background: (.*?);/)?.[1])).size).toBe(8)
  })

  it('declara una imagen con valor y meta y deja la leyenda con icono y texto', () => {
    const view = bullet()
    expect(view.find('[role="img"]').attributes('aria-label')).toBe(`Ingresos: ${formatNumber(70)}, meta ${formatNumber(90)}`)
    const levels = view.findAll('.level')
    expect(levels).toHaveLength(3)
    expect(levels.every((level) => level.find('svg').exists())).toBe(true)
    expect(levels[0].text()).toContain('Malo')
    expect(levels[0].text()).toContain('Vencido')
    const plain = bullet({ ranges: [{ upTo: 10, label: 'x' }] })
    expect(plain.find('.level .swatch').exists()).toBe(true)
  })

  it('el valor visible usa cifras tabulares y la tabla lista valor, meta y rangos', () => {
    const view = bullet()
    expect(view.find('.figure').classes()).toContain('n-num')
    expect(view.findAll('tbody tr')).toHaveLength(5)
    expect(view.find('caption').text()).toBe('Ingresos')
  })

  it('los textos salen del diccionario y la región da el formato', () => {
    const view = bullet({ region: 'us', value: 1234.5 }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.find('[role="img"]').attributes('aria-label')).toContain('target')
    expect(view.find('.figure').text()).toBe(formatNumber(1234.5, {}, { region: 'us' }))
    expect(view.findAll('thead th')[0].text()).toBe('Range')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaBulletChart)
  })
})
