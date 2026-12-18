import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaStackedBarChart from '../src/components/NebulaStackedBarChart.vue'
import { NebulaStackedBarChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const categories = ['Q1', 'Q2', 'Q3']
const series = [
  { id: 'a', label: 'Producto A', values: [10, 20, 0] },
  { id: 'b', label: 'Producto B', values: [30, 20, 0] },
]
const chart = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaStackedBarChart, { props: { categories, series, ariaLabel: 'Ventas', ...props }, ...options })
const segs = (view: ReturnType<typeof chart>) => view.findAll('rect.seg')
const heightOf = (segment: ReturnType<typeof segs>[number]) => Number(segment.attributes('height'))

describe('NebulaStackedBarChart', () => {
  it('con entradas vacías muestra el estado vacío', () => {
    for (const props of [{ categories: [] }, { series: [] }, { hiddenIds: ['a', 'b'] }]) {
      const view = chart(props)
      expect(view.find('.chart-empty').exists()).toBe(true)
      expect(view.find('svg').exists()).toBe(false)
    }
  })

  it('en absoluto las alturas de una columna suman el total y no se pintan segmentos en cero', () => {
    const view = chart()
    expect(segs(view)).toHaveLength(4)
    const first = segs(view).filter((segment) => segment.attributes('data-mark')!.endsWith('c0'))
    const second = segs(view).filter((segment) => segment.attributes('data-mark')!.endsWith('c1'))
    expect(heightOf(first[0]) / heightOf(first[1])).toBeCloseTo(10 / 30)
    expect(heightOf(second[0])).toBeCloseTo(heightOf(second[1]))
    expect(heightOf(first[0]) + heightOf(first[1])).toBeGreaterThan(heightOf(second[0]) + heightOf(second[1]) - 0.001)
  })

  it('en porcentaje cada columna llena el mismo alto y una suma 0 queda vacía sin NaN', () => {
    const view = chart({ mode: 'percent' })
    const heights = (column: string) =>
      segs(view)
        .filter((segment) => segment.attributes('data-mark')!.endsWith(column))
        .reduce((sum, segment) => sum + heightOf(segment), 0)
    expect(heights('c0')).toBeCloseTo(heights('c1'))
    expect(heights('c2')).toBe(0)
    expect(view.html()).not.toContain('NaN')
    expect(view.findAll('.axis text').at(-1)!.text()).toBe(formatNumber(1, { style: 'percent', maximumFractionDigits: 1 }))
  })

  it('un modo desconocido se trata como absoluto', () => {
    const view = chart({ mode: 'raro' })
    expect(view.findAll('.axis text').at(-1)!.text()).not.toContain('%')
  })

  it('negativos y no finitos cuentan como cero', () => {
    const view = chart({ series: [{ id: 'a', label: 'A', values: [-5, Number.NaN, 4] }] })
    expect(segs(view)).toHaveLength(1)
    expect(view.html()).not.toContain('NaN')
  })

  it('una serie oculta no se dibuja y las demás conservan su color', () => {
    const view = chart({ hiddenIds: ['a'] })
    expect(segs(view)).toHaveLength(2)
    expect((segs(view)[0].element as SVGElement).style.fill).toBe(seriesColor(1))
  })

  it('cada serie y cada punto aceptan color propio', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({ id: `s${index}`, label: `S${index}`, values: [1, 1], color: `rgb(${index} 9 9)` }))
    const view = chart({ categories: ['x', 'y'], series: many })
    expect(new Set(segs(view).map((segment) => (segment.element as SVGElement).style.fill)).size).toBe(8)
    const points = chart({ categories: ['x', 'y'], series: [{ id: 'p', label: 'P', values: [1, 1], pointColors: ['rgb(1 2 3)', 'rgb(4 5 6)'] }] })
    expect(segs(points).map((segment) => (segment.element as SVGElement).style.fill)).toEqual(['rgb(1 2 3)', 'rgb(4 5 6)'])
  })

  it('el tooltip muestra todas las series de la categoría con cifras tabulares', async () => {
    const view = chart()
    await segs(view)[0].trigger('pointerenter')
    expect(view.find('.chart-tip strong').text()).toBe('Q1')
    expect(view.findAll('.chart-tip .n-num').map((item) => item.text())).toEqual([formatNumber(10), formatNumber(30)])
    await segs(view)[0].trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
  })

  it('en porcentaje el tooltip incluye el valor y su proporción', async () => {
    const view = chart({ mode: 'percent' })
    await segs(view)[0].trigger('pointerenter')
    expect(view.find('.chart-tip .n-num').text()).toBe(`${formatNumber(10)} (${formatNumber(0.25, { style: 'percent', maximumFractionDigits: 1 })})`)
  })

  it('el slot tooltip recibe el índice y los elementos', async () => {
    const view = chart({}, { slots: { tooltip: '<template #tooltip="{ index, items }"><em>{{ index }}-{{ items.length }}</em></template>' } })
    await segs(view)[2].trigger('pointerenter')
    expect(view.find('.chart-tip em').text()).toBe('1-2')
  })

  it('clic, Enter y Espacio emiten la selección y el resto de teclas recorre las marcas', async () => {
    const view = chart({}, { attachTo: document.body })
    await segs(view)[0].trigger('click')
    await segs(view)[1].trigger('keydown', { key: 'Enter' })
    await segs(view)[2].trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toEqual([[{ seriesId: 'a', index: 0 }], [{ seriesId: 'b', index: 0 }], [{ seriesId: 'a', index: 1 }]])
    expect(segs(view).map((segment) => segment.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    await segs(view)[0].trigger('keydown', { key: 'ArrowUp' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(segs(view)[1].element)
    expect(view.find('.chart-tip').exists()).toBe(true)
    await segs(view)[1].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await segs(view)[1].trigger('blur')
    view.unmount()
  })

  it('la tabla oculta ofrece la misma selección que las marcas', async () => {
    const view = chart()
    const buttons = view.findAll('table button')
    expect(buttons).toHaveLength(6)
    expect(buttons[0].attributes('tabindex')).toBe('-1')
    await buttons[3].trigger('click')
    expect(view.emitted('select')?.[0]).toEqual([{ seriesId: 'b', index: 1 }])
    expect(view.find('svg').element.contains(view.find('table').element)).toBe(false)
  })

  it('declara grupo con una sola parada de tabulación y botones nombrados', () => {
    const view = chart()
    expect(view.attributes('role')).toBe('group')
    expect(view.find('svg').attributes('role')).toBeUndefined()
    expect(segs(view)[0].attributes('role')).toBe('button')
    expect(segs(view)[0].attributes('aria-label')).toBe(`Q1: Producto A ${formatNumber(10)}`)
  })

  it('los textos salen del diccionario', () => {
    const en = chart({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(en.find('th').text()).toBe('Category')
    expect(chart({ series: [] }).find('.chart-empty').text()).toBe('Sin datos para mostrar')
  })

  it('con muchas categorías omite etiquetas y reserva ancho mínimo', () => {
    const many = Array.from({ length: 50 }, (_, index) => `C${index}`)
    const view = chart({ categories: many, series: [{ id: 'a', label: 'A', values: many.map(() => 1) }] })
    expect(view.findAll('text.chart-label:not(.n-num)').length).toBeLessThan(50)
    expect(view.find('.chart-plot').attributes('style')).toContain('min-width')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaStackedBarChart)
  })

  describe('teclado', () => {
    const press = async (view: ReturnType<typeof chart>, from: number, key: string) => {
      await segs(view)[from].trigger('focus')
      await segs(view)[from].trigger('keydown', { key })
      await view.vm.$nextTick()
      return segs(view).findIndex((segment) => segment.element === document.activeElement)
    }

    it('arriba y abajo recorren la pila y izquierda y derecha las categorías', async () => {
      const view = chart({}, { attachTo: document.body })
      expect(await press(view, 0, 'ArrowUp')).toBe(1)
      expect(await press(view, 1, 'ArrowDown')).toBe(0)
      expect(await press(view, 0, 'ArrowRight')).toBe(2)
      expect(await press(view, 3, 'ArrowLeft')).toBe(1)
      expect(await press(view, 0, 'ArrowDown')).toBe(0)
      expect(await press(view, 3, 'ArrowRight')).toBe(3)
      view.unmount()
    })

    it('con una serie inicial en cero la primera parada es la primera celda con marca y Inicio y Fin la alcanzan', async () => {
      const view = chart(
        {
          series: [
            { id: 'a', label: 'Producto A', values: [0, 20, 10] },
            { id: 'b', label: 'Producto B', values: [30, 20, 0] },
          ],
        },
        { attachTo: document.body },
      )
      expect(segs(view).map((segment) => segment.attributes('aria-label')?.split(':')[0])).toEqual(['Q1', 'Q2', 'Q2', 'Q3'])
      expect(segs(view).map((segment) => segment.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
      expect(await press(view, 0, 'End')).toBe(3)
      expect(await press(view, 3, 'Home')).toBe(0)
      expect(await press(view, 0, 'ArrowRight')).toBe(2)
      expect(await press(view, 2, 'ArrowRight')).toBe(3)
      view.unmount()
    })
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
      expect(toggle.attributes('aria-expanded')).toBe('true')
      expect(view.find('.sr-only table').exists()).toBe(false)
      const buttons = view.findAll('table button')
      expect(buttons[0].attributes('tabindex')).toBe('0')
      await buttons[3].trigger('click')
      expect(view.emitted('select')?.[0]).toEqual([{ seriesId: 'b', index: 1 }])
      await toggle.trigger('click')
      expect(view.find('.sr-only table').exists()).toBe(true)
    })

    it('el texto sale del diccionario', () => {
      const en = chart({ dataToggle: true }, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
      expect(en.find('.data > button').text()).toBe('View data')
    })
  })
})
