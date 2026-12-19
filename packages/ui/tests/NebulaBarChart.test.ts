import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaBarChart from '../src/charts/NebulaBarChart.vue'
import { resetChartWarnings } from '../src/utils/chartScale'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'

enableAutoUnmount(afterEach)

describe('NebulaBarChart', () => {
  it('nombra las barras con una o dos series', () => {
    expect(
      mount(NebulaBarChart, { props: { labels: ['a'], a: [1], aName: 'Ventas' } })
        .find('.bars')
        .attributes('aria-label'),
    ).toBe('Barras: Ventas')
    expect(
      mount(NebulaBarChart, { props: { labels: ['a'], a: [1], b: [2], aName: 'Ventas', bName: 'Meta' } })
        .find('.bars')
        .attributes('aria-label'),
    ).toBe('Barras: Ventas y Meta')
  })

  it('la altura de cada barra es proporcional al máximo de ambas series', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a', 'b'], a: [5, 10], b: [20, 0], aName: 'A', bName: 'B' } })
    expect(w.findAll('.bar.a').map((bar) => bar.attributes('style'))).toEqual([expect.stringContaining('height: 25%'), expect.stringContaining('height: 50%')])
    expect(w.findAll('.bar.b')[0].attributes('style')).toContain('height: 100%')
    expect(w.findAll('.bar.a')[1].attributes('style')).toContain('animation-delay: 60ms')
    expect(w.findAll('.bar.b')[1].attributes('style')).toContain('animation-delay: 100ms')
    expect(w.findAll('.bar.a')[0].attributes('title')).toBe('A: 5')
    expect(w.findAll('.bar.b')[0].attributes('title')).toBe('B: 20')
  })

  it('sin segunda serie no dibuja sus barras y usa el alto por defecto o el propio', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a'], a: [4], aName: 'A' } })
    expect(w.find('.bar.b').exists()).toBe(false)
    expect(w.find('.bar.a').attributes('style')).toContain('height: 100%')
    expect(w.find('.bars').attributes('style')).toContain('height: var(--chart-h)')
    expect(
      mount(NebulaBarChart, { props: { labels: ['a'], a: [4], aName: 'A', height: 120 } })
        .find('.bars')
        .attributes('style'),
    ).toContain('height: 120px')
    expect(w.findAll('.l').map((label) => label.text())).toEqual(['a'])
  })
})

describe('NebulaBarChart datos raros', () => {
  it.each([
    ['sin etiquetas', { labels: [], a: [], aName: 'A' }],
    ['todo cero', { labels: ['a', 'b'], a: [0, 0], aName: 'A' }],
    ['valores no numéricos', { labels: ['a', 'b'], a: [Number.NaN, Number.POSITIVE_INFINITY], aName: 'A' }],
    ['datos más cortos', { labels: ['a', 'b', 'c'], a: [3], aName: 'A' }],
    ['negativos', { labels: ['a', 'b'], a: [-4, 4], aName: 'A' }],
    ['segunda serie más corta', { labels: ['a', 'b'], a: [1, 2], b: [1], aName: 'A', bName: 'B' }],
  ])('%s no produce NaN en las alturas', (_case, props) => {
    const w = mount(NebulaBarChart, { props })
    expect(w.html()).not.toContain('NaN')
    expect(w.findAll('.bar').every((bar) => /height: \d+(\.\d+)?%/.test(bar.attributes('style')!))).toBe(true)
  })

  it('con todo en cero las barras miden 0 %', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a'], a: [0], aName: 'A' } })
    expect(w.find('.bar').attributes('style')).toContain('height: 0%')
  })

  it('el color de cada serie sale de la paleta compartida', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a'], a: [1], b: [2], aName: 'A', bName: 'B' } })
    expect(w.find('.bar.a').attributes('style')).toContain('--c: var(--link)')
    expect(w.find('.bar.b').attributes('style')).toContain('--c: var(--info-ic)')
  })

  it.each([0, -3, Number.NaN])('un alto no válido %s usa el token', (height) => {
    expect(
      mount(NebulaBarChart, { props: { labels: ['a'], a: [1], aName: 'A', height } })
        .find('.bars')
        .attributes('style'),
    ).toContain('var(--chart-h)')
  })

  it('describe los valores de cada barra en un resumen enlazado', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['T1', 'T2'], a: [3, 5], b: [4, 6], aName: 'Ventas', bName: 'Meta' } })
    const summary = w.find(`#${w.find('.bars').attributes('aria-describedby')}`)
    expect(summary.classes()).toContain('sr-only')
    expect(summary.text()).toBe('T1: Ventas 3, Meta 4. T2: Ventas 5, Meta 6')
    const single = mount(NebulaBarChart, { props: { labels: ['T1'], a: [3], aName: 'Ventas' } })
    expect(single.find(`#${single.find('.bars').attributes('aria-describedby')}`).text()).toBe('T1: Ventas 3')
  })
})

describe('NebulaBarChart valores no válidos', () => {
  it('un negativo se avisa una vez y el resumen indica no válido', () => {
    resetChartWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const w = mount(NebulaBarChart, { props: { labels: ['a', 'b'], a: [-3, 4], aName: 'Ventas' } })
    mount(NebulaBarChart, { props: { labels: ['a'], a: [-1], aName: 'Ventas' } })
    expect(w.find('.sr-only').text()).toBe('a: Ventas no válido. b: Ventas 4')
    expect(w.find('.a').attributes('title')).toBe('Ventas: no válido')
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it('formatea los valores con la región', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a'], a: [12345], aName: 'Ventas' } })
    expect(w.find('.a').attributes('title')).toBe('Ventas: 12,345')
  })
})

describe('NebulaBarChart ver datos', () => {
  const base = { labels: ['T1', 'T2'], a: [3, 5], b: [4, 6], aName: 'Ventas', bName: 'Meta' }

  it('sin la prop no hay botón ni tabla', () => {
    const w = mount(NebulaBarChart, { props: base })
    expect(w.find('button').exists()).toBe(false)
    expect(w.find('table').exists()).toBe(false)
  })

  it('con la prop el botón muestra y oculta la tabla con los mismos valores', async () => {
    const w = mount(NebulaBarChart, { props: { ...base, dataToggle: true } })
    const toggle = w.find('.data > button')
    expect(toggle.text()).toBe('Ver datos')
    expect(w.find('.sr-only table').exists()).toBe(true)
    await toggle.trigger('click')
    expect(toggle.text()).toBe('Ocultar datos')
    expect(w.find('.data-view table').exists()).toBe(true)
    expect(w.findAll('thead th').map((th) => th.text())).toEqual(['Categoría', 'Ventas', 'Meta'])
    expect(w.findAll('tbody td').map((td) => td.text())).toEqual(['3', '4', '5', '6'])
    expect(w.find('table').attributes('role')).toBeUndefined()
    expect(w.find('.bars table').exists()).toBe(false)
  })

  it('con una serie la tabla tiene una columna y un valor no válido se indica', () => {
    const w = mount(NebulaBarChart, { props: { labels: ['a'], a: [-1], aName: 'A', dataToggle: true } })
    expect(w.findAll('thead th')).toHaveLength(2)
    expect(w.find('tbody td').text()).toBe('no válido')
  })

  it('sin etiquetas no hay botón y el texto sale del diccionario', () => {
    expect(
      mount(NebulaBarChart, { props: { labels: [], a: [], aName: 'A', dataToggle: true } })
        .find('button')
        .exists(),
    ).toBe(false)
    const en = mount(NebulaBarChart, {
      props: { ...base, dataToggle: true },
      global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } },
    })
    expect(en.find('.data > button').text()).toBe('View data')
  })
})
