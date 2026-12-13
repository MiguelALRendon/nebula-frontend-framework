import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import AreaChart from '../src/charts/AreaChart.vue'
import BarChart from '../src/charts/BarChart.vue'
import DonutChart from '../src/charts/DonutChart.vue'
import Sparkline from '../src/charts/Sparkline.vue'

enableAutoUnmount(afterEach)

const SERIES = [
  { name: 'Ingresos', data: [10, 34, 20] },
  { name: 'Gastos', data: [5, 8, 12] },
]

function area(props: Record<string, unknown> = {}) {
  return mount(AreaChart, { props: { labels: ['ene', 'feb', 'mar'], series: SERIES, ...props }, attachTo: document.body })
}

const pointer = (clientX: number) => new PointerEvent('pointermove', { clientX, bubbles: true })

describe('AreaChart', () => {
  it('nombra la gráfica con las series y ajusta el máximo a la decena superior', () => {
    const w = area()
    expect(w.find('svg').attributes('aria-label')).toBe('Gráfica de Ingresos y Gastos')
    expect(
      w
        .findAll('.tick')
        .slice(0, 3)
        .map((tick) => tick.text()),
    ).toEqual(['0', '20', '40'])
    expect(w.findAll('.legend li').map((item) => item.text())).toEqual(['Ingresos', 'Gastos'])
  })

  it('el viewBox usa el alto por defecto y uno propio', () => {
    expect(area().find('svg').attributes('viewBox')).toBe('0 0 600 220')
    expect(area({ height: 300 }).find('svg').attributes('viewBox')).toBe('0 0 600 300')
  })

  it('dibuja una curva suave por serie y su área cerrada hasta el eje', () => {
    const w = area()
    const lines = w.findAll('path.line').map((line) => line.attributes('d'))
    expect(lines[0].startsWith('M34,')).toBe(true)
    expect(lines[0]).toContain('C')
    expect(lines[0].split('C')).toHaveLength(3)
    expect(w.find('path.area').attributes('d')).toMatch(/ L590,194 L34,194 Z$/)
    expect(w.findAll('linearGradient')).toHaveLength(2)
  })

  it('la posición vertical sigue el valor', () => {
    const d = area({ series: [{ name: 'A', data: [0, 40] }], labels: ['a', 'b'] })
      .find('path.line')
      .attributes('d')!
    expect(d.startsWith('M34,194')).toBe(true)
    expect(d.endsWith('590,14')).toBe(true)
  })

  it('al mover el puntero muestra el punto más cercano con su valor y unidad, y al salir lo oculta', async () => {
    const w = area({ unit: ' k' })
    const svg = w.find('svg').element
    Object.defineProperty(svg, 'getBoundingClientRect', { value: () => ({ left: 0, width: 600, top: 0, height: 220, right: 600, bottom: 220 }) })
    svg.dispatchEvent(pointer(312))
    await w.vm.$nextTick()
    expect(w.find('.tip strong').text()).toBe('feb')
    expect(w.find('.tip').text()).toContain('Ingresos: 34 k')
    expect(w.findAll('.dot')).toHaveLength(2)
    expect(w.findAll('.tick.on').map((tick) => tick.text())).toEqual(['feb'])
    await w.find('svg').trigger('pointerleave')
    expect(w.find('.tip').exists()).toBe(false)
  })

  it('el puntero fuera de la gráfica se acota al primer y al último punto', async () => {
    const w = area()
    const svg = w.find('svg').element
    Object.defineProperty(svg, 'getBoundingClientRect', { value: () => ({ left: 100, width: 600 }) })
    svg.dispatchEvent(pointer(0))
    await w.vm.$nextTick()
    expect(w.find('.tip strong').text()).toBe('ene')
    svg.dispatchEvent(pointer(5000))
    await w.vm.$nextTick()
    expect(w.find('.tip strong').text()).toBe('mar')
  })
})

describe('BarChart', () => {
  it('nombra las barras con una o dos series', () => {
    expect(mount(BarChart, { props: { labels: ['a'], a: [1], aName: 'Ventas' } }).attributes('aria-label')).toBe('Barras: Ventas')
    expect(mount(BarChart, { props: { labels: ['a'], a: [1], b: [2], aName: 'Ventas', bName: 'Meta' } }).attributes('aria-label')).toBe('Barras: Ventas y Meta')
  })

  it('la altura de cada barra es proporcional al máximo de ambas series', () => {
    const w = mount(BarChart, { props: { labels: ['a', 'b'], a: [5, 10], b: [20, 0], aName: 'A', bName: 'B' } })
    expect(w.findAll('.bar.a').map((bar) => bar.attributes('style'))).toEqual([expect.stringContaining('height: 25%'), expect.stringContaining('height: 50%')])
    expect(w.findAll('.bar.b')[0].attributes('style')).toContain('height: 100%')
    expect(w.findAll('.bar.a')[1].attributes('style')).toContain('animation-delay: 60ms')
    expect(w.findAll('.bar.b')[1].attributes('style')).toContain('animation-delay: 100ms')
    expect(w.findAll('.bar.a')[0].attributes('title')).toBe('A: 5')
    expect(w.findAll('.bar.b')[0].attributes('title')).toBe('B: 20')
  })

  it('sin segunda serie no dibuja sus barras y usa el alto por defecto o el propio', () => {
    const w = mount(BarChart, { props: { labels: ['a'], a: [4], aName: 'A' } })
    expect(w.find('.bar.b').exists()).toBe(false)
    expect(w.find('.bar.a').attributes('style')).toContain('height: 100%')
    expect(w.attributes('style')).toContain('height: 190px')
    expect(mount(BarChart, { props: { labels: ['a'], a: [4], aName: 'A', height: 120 } }).attributes('style')).toContain('height: 120px')
    expect(w.findAll('.l').map((label) => label.text())).toEqual(['a'])
  })
})

describe('DonutChart', () => {
  const ITEMS = [
    { label: 'Activos', value: 30, color: 'var(--p-500)' },
    { label: 'Pausados', value: 10, color: 'var(--s-600)' },
  ]

  it('nombra la distribución y reparte la circunferencia por valor', () => {
    const w = mount(DonutChart, { props: { items: ITEMS, center: '40', sub: 'total' } })
    expect(w.find('svg').attributes('aria-label')).toBe('Distribución: Activos 30, Pausados 10')
    const segs = w.findAll('.seg')
    const circumference = 2 * Math.PI * 54
    expect(Number(segs[0].attributes('stroke-dasharray')!.split(' ')[0])).toBeCloseTo(circumference * 0.75 - 5)
    expect(Number(segs[1].attributes('stroke-dashoffset'))).toBeCloseTo(-circumference * 0.75)
    expect(segs[1].attributes('style')).toContain('animation-delay: 120ms')
    expect(w.find('.big').text()).toBe('40')
    expect(w.find('.sub').text()).toBe('total')
    expect(w.find('svg').attributes('width')).toBe('170')
  })

  it('un segmento muy pequeño no tiene longitud negativa', () => {
    const w = mount(DonutChart, {
      props: {
        items: [
          { label: 'a', value: 1000, color: 'x' },
          { label: 'b', value: 0.001, color: 'y' },
        ],
        size: 90,
      },
    })
    expect(w.findAll('.seg')[1].attributes('stroke-dasharray')!.startsWith('0 ')).toBe(true)
    expect(w.find('svg').attributes('width')).toBe('90')
  })

  it('al pasar sobre un segmento o su leyenda destaca su valor y atenúa el resto', async () => {
    const w = mount(DonutChart, { props: { items: ITEMS, center: '40', sub: 'total' } })
    await w.findAll('.seg')[1].trigger('pointerenter')
    expect(w.find('.big').text()).toBe('10')
    expect(w.find('.sub').text()).toBe('Pausados')
    expect(w.findAll('.seg').map((seg) => seg.classes().includes('dim'))).toEqual([true, false])
    await w.findAll('.seg')[1].trigger('pointerleave')
    expect(w.find('.big').text()).toBe('40')
    await w.findAll('.leg li')[0].trigger('pointerenter')
    expect(w.find('.sub').text()).toBe('Activos')
    await w.findAll('.leg li')[0].trigger('pointerleave')
    expect(w.findAll('.seg').some((seg) => seg.classes().includes('dim'))).toBe(false)
    expect(w.findAll('.leg b').map((value) => value.text())).toEqual(['30', '10'])
  })
})

describe('Sparkline', () => {
  const points = (data: number[]) => mount(Sparkline, { props: { data } }).find('polyline').attributes('points')

  it('reparte los puntos a lo ancho y escala entre el mínimo y el máximo', () => {
    expect(points([10, 30, 20])).toBe('0,28 50,4 100,16')
  })

  it('una serie constante queda plana en la base sin dividir entre cero', () => {
    expect(points([7, 7])).toBe('0,28 100,28')
  })

  it('es decorativa para la tecnología de asistencia', () => {
    const w = mount(Sparkline, { props: { data: [1, 2] } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.attributes('viewBox')).toBe('0 0 100 32')
  })
})
