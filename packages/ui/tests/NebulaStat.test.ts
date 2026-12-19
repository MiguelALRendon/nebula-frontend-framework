import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaStat from '../src/components/NebulaStat.vue'
import NebulaSparkline from '../src/charts/NebulaSparkline.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { NebulaStat as Exported } from '../src/index'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { registerRegion, setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

const stat = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(NebulaStat, { props: { label: 'Ventas', value: 1234, ...props }, slots })
const delta = (view: ReturnType<typeof stat>) => view.find('.delta').text()

describe('NebulaStat', () => {
  it('un valor cadena se muestra tal cual y uno no numérico no pinta NaN', () => {
    expect(stat({ value: 'N/D' }).find('.num').text()).toBe('N/D')
    for (const value of [Number.NaN, Infinity, -Infinity]) expect(stat({ value }).find('.num').text()).toBe('—')
    expect(stat({ value: undefined }).find('.num').text()).toBe('')
  })

  it('comparación con divisor cero, base inválida o valor cadena da guion y nunca NaN', () => {
    expect(delta(stat({ comparison: { value: 0, label: 'Mes' } }))).toContain('—')
    expect(delta(stat({ value: 'N/D', comparison: { value: 10, label: 'Mes' } }))).toContain('—')
    expect(delta(stat({ comparison: { value: Number.NaN, label: 'Mes' } }))).toContain('—')
    expect(delta(stat({ value: Number.NaN, comparison: { value: 5, label: 'Mes' } }))).toContain('—')
    expect(delta(stat({ value: 1e308, comparison: { value: 1e-308, label: 'Mes' } }))).toContain('—')
    expect(stat({ comparison: { value: 0, label: 'Mes' } }).text()).not.toContain('NaN')
  })

  it('calcula la variación como fracción y usa el valor absoluto de una base negativa', () => {
    expect(delta(stat({ value: 110, comparison: { value: 100, label: 'Mes' } }))).toContain('+10')
    expect(delta(stat({ value: 90, comparison: { value: 100, label: 'Mes' } }))).toContain('-10')
    expect(delta(stat({ value: -50, comparison: { value: -100, label: 'Mes' } }))).toContain('+50')
    expect(delta(stat({ value: 100, comparison: { value: 100, label: 'Mes' } }))).not.toMatch(/[+-]/)
  })

  it('la comparación muestra etiqueta y valor base formateados', () => {
    const view = stat({ value: 2000, comparison: { value: 1500, label: 'Mes anterior' } })
    expect(view.find('.cmp-text').text()).toBe('Mes anterior: 1,500')
    expect(view.find('.cmp .sr-only').text()).toBe('Variación')
  })

  it('una comparación que no es objeto se ignora', () => {
    expect(stat({ comparison: null }).find('.cmp').exists()).toBe(false)
    expect(stat({ comparison: 'x' }).find('.cmp').exists()).toBe(false)
  })

  it('la tendencia lleva icono y texto sin depender del color', () => {
    for (const [trend, icon, text] of [
      ['up', 'trendup', 'sube'],
      ['down', 'trenddown', 'baja'],
      ['flat', 'minus', 'sin cambio'],
    ]) {
      const view = stat({ trend })
      expect(view.find('.trend').text()).toBe(text)
      expect(view.find('.trend').findComponent(NebulaIcon).props('name')).toBe(icon)
    }
  })

  it('una tendencia inválida o ausente no pinta la etiqueta ni el pie', () => {
    expect(stat({ trend: 'lateral' }).find('.trend').exists()).toBe(false)
    expect(stat().find('.foot').exists()).toBe(false)
  })

  it('el tono lo pone el consumidor y sin tono la tendencia es neutra', () => {
    expect(stat({ trend: 'up', tone: 'success' }).find('.trend').classes()).toContain('t-success')
    expect(stat({ trend: 'down', tone: 'inventado' }).find('.trend').classes()).toContain('t-info')
    expect(stat({ trend: 'up' }).find('.trend').classes()).toContain('neutral')
  })

  it('el sparkline solo aparece con dos o más puntos finitos', () => {
    expect(
      stat({ series: [3] })
        .findComponent(NebulaSparkline)
        .exists(),
    ).toBe(false)
    expect(stat({ series: [] }).findComponent(NebulaSparkline).exists()).toBe(false)
    expect(
      stat({ series: [1, Number.NaN] })
        .findComponent(NebulaSparkline)
        .exists(),
    ).toBe(false)
    expect(stat({ series: 'abc' }).findComponent(NebulaSparkline).exists()).toBe(false)
    const view = stat({ series: [1, Number.NaN, 2, 3] })
    expect(view.findComponent(NebulaSparkline).props('data')).toEqual([1, 2, 3])
    expect(view.find('.sp').attributes('aria-hidden')).toBe('true')
  })

  it('el valor lleva cifras tabulares, unidad y formato propio', () => {
    const view = stat({ value: 1234.5, unit: 'kg', format: { style: 'currency', currency: 'MXN' } })
    expect(view.find('.num').classes()).toContain('n-num')
    expect(view.find('.unit').text()).toBe('kg')
    expect(view.find('.num').text()).toContain('$1,234.50')
  })

  it('el valor sigue la región y el delta también', () => {
    registerRegion({ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
    expect(stat({ value: 1234567.5 }).find('.num').text()).toBe('1,234,567.5')
    setRegion('test-de')
    expect(stat({ value: 1234567.5 }).find('.num').text()).toBe('1.234.567,5')
    expect(stat({ value: 1234567.5, region: 'mx' }).find('.num').text()).toBe('1,234,567.5')
    expect(delta(stat({ value: 110, comparison: { value: 100, label: 'x' } }))).toContain('+10')
  })

  it('el nombre accesible del artículo es la etiqueta', () => {
    const view = stat()
    const id = view.find('article').attributes('aria-labelledby')!
    expect(view.find(`[id="${id}"]`).text()).toBe('Ventas')
  })

  it('los textos salen del diccionario en inglés y de uno inyectado', () => {
    setLocale('en')
    expect(stat({ trend: 'up' }).find('.trend').text()).toBe('up')
    setLocale('es')
    const own = createI18n({ locale: 'es', dictionaries: { es: { 'nebula.stat.up': 'subió' } } })
    const view = mount(NebulaStat, { props: { label: 'x', value: 1, trend: 'up' }, global: { provide: { [NEBULA_I18N as symbol]: own } } })
    expect(view.find('.trend').text()).toBe('subió')
  })

  it('el icono y el pie llegan por slots y se exporta desde la librería', () => {
    const view = stat({}, { icon: '<i class="mine" />', footer: '<b class="extra">+3</b>' })
    expect(view.find('.ic .mine').exists()).toBe(true)
    expect(view.find('.foot .extra').text()).toBe('+3')
    expect(stat().find('.ic').exists()).toBe(false)
    expect(Exported).toBe(NebulaStat)
  })
})
