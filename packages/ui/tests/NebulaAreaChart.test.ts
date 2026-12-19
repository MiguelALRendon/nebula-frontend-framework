import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaAreaChart from '../src/charts/NebulaAreaChart.vue'
import { resetChartWarnings } from '../src/utils/chartScale'

enableAutoUnmount(afterEach)

const SERIES = [
  { name: 'Ingresos', data: [10, 34, 20] },
  { name: 'Gastos', data: [5, 8, 12] },
]

function area(props: Record<string, unknown> = {}) {
  return mount(NebulaAreaChart, { props: { labels: ['ene', 'feb', 'mar'], series: SERIES, ...props }, attachTo: document.body })
}

const pointer = (clientX: number) => new PointerEvent('pointermove', { clientX, bubbles: true })

describe('NebulaAreaChart', () => {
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

describe('NebulaAreaChart datos raros', () => {
  const finite = (w: ReturnType<typeof area>) => w.html().includes('NaN') || w.html().includes('Infinity')

  it.each([
    ['sin etiquetas ni datos', { labels: [], series: [{ name: 'A', data: [] }] }],
    ['sin series', { labels: ['a', 'b'], series: [] }],
    ['un solo punto', { labels: ['a'], series: [{ name: 'A', data: [5] }] }],
    ['todo cero', { labels: ['a', 'b'], series: [{ name: 'A', data: [0, 0] }] }],
    ['valores no numéricos', { labels: ['a', 'b', 'c'], series: [{ name: 'A', data: [Number.NaN, Number.POSITIVE_INFINITY, 3] }] }],
    ['datos más cortos que las etiquetas', { labels: ['a', 'b', 'c'], series: [{ name: 'A', data: [1] }] }],
    ['negativos', { labels: ['a', 'b'], series: [{ name: 'A', data: [-5, 5] }] }],
    ['un valor fuera de magnitud', { labels: ['a', 'b'], series: [{ name: 'A', data: [1e20, 3] }] }],
  ])('%s no produce NaN ni infinitos en el dibujo', (_case, props) => {
    expect(finite(area(props as never))).toBe(false)
  })

  it('un hueco parte la línea en tramos y no pinta su punto', async () => {
    const w = area({ labels: ['a', 'b', 'c'], series: [{ name: 'A', data: [1, Number.NaN, 3] }] })
    w.find('svg').element.getBoundingClientRect = () => ({ left: 0, width: 600 }) as DOMRect
    expect(w.find('path.line').attributes('d')!.match(/M/g)).toHaveLength(2)
    await w.find('svg').trigger('pointermove', { clientX: 317 })
    expect(w.findAll('circle.dot')).toHaveLength(0)
    expect(w.find('.tip b').text()).toBe('—')
  })

  it('con varias etiquetas, el cursor acota el índice a los datos', async () => {
    const w = area()
    const svg = w.find('svg').element
    svg.getBoundingClientRect = () => ({ left: 0, width: 600 }) as DOMRect
    await w.find('svg').trigger('pointermove', { clientX: 5000 })
    expect(w.find('.tip strong').text()).toBe('mar')
    await w.find('svg').trigger('pointerleave')
    expect(w.find('.tip').exists()).toBe(false)
  })

  it('el color de cada serie sale de la paleta compartida y los valores del aviso son tabulares', async () => {
    const w = area()
    expect(w.findAll('path.line')[0].attributes('style')).toContain('--c: var(--link)')
    expect(w.findAll('path.line')[1].attributes('style')).toContain('--c: var(--info-ic)')
    await w.find('svg').trigger('pointermove', { clientX: 100 })
    expect(w.findAll('.tip b').every((value) => value.classes().includes('n-num'))).toBe(true)
  })

  it('con más series que colores cicla la paleta', () => {
    const many = Array.from({ length: 9 }, (_, index) => ({ name: `S${index}`, data: [1, 2, 3] }))
    expect(area({ series: many }).findAll('path.line')[8].attributes('style')).toContain('--c: var(--link)')
  })

  it('el alto propio manda; sin él sale del token de densidad', () => {
    expect(area({ height: 300 }).find('svg').attributes('viewBox')).toBe('0 0 600 300')
    expect(area().find('svg').attributes('viewBox')).toBe('0 0 600 220')
  })

  it('con el alto del token cambia al cambiar la densidad', async () => {
    document.documentElement.style.setProperty('--chart-area-h', '170px')
    const w = area()
    await w.vm.$nextTick()
    expect(w.find('svg').attributes('viewBox')).toBe('0 0 600 170')
    document.documentElement.removeAttribute('style')
  })

  it('declara un resumen con todos los valores y lo enlaza al gráfico', () => {
    const w = area({ unit: '%' })
    const svg = w.find('svg')
    const summary = w.find(`#${svg.attributes('aria-describedby')}`)
    expect(summary.classes()).toContain('sr-only')
    expect(summary.text()).toBe('ene: Ingresos 10%, Gastos 5%. feb: Ingresos 34%, Gastos 8%. mar: Ingresos 20%, Gastos 12%')
  })

  it('con el teclado el foco no tapa el anillo y las flechas, Inicio y Fin recorren los puntos', async () => {
    const w = area()
    const svg = w.find('svg')
    expect(svg.attributes('tabindex')).toBe('0')
    await svg.trigger('focus')
    expect(w.find('.tip').exists()).toBe(false)
    await svg.trigger('keydown', { key: 'ArrowRight' })
    expect(w.find('.tip strong').text()).toBe('ene')
    await svg.trigger('keydown', { key: 'ArrowRight' })
    expect(w.find('.tip strong').text()).toBe('feb')
    await svg.trigger('keydown', { key: 'End' })
    expect(w.find('.tip strong').text()).toBe('mar')
    await svg.trigger('keydown', { key: 'ArrowRight' })
    expect(w.find('.tip strong').text()).toBe('mar')
    await svg.trigger('keydown', { key: 'Home' })
    expect(w.find('.tip strong').text()).toBe('ene')
    await svg.trigger('keydown', { key: 'ArrowLeft' })
    expect(w.find('.tip strong').text()).toBe('ene')
    await svg.trigger('blur')
    expect(w.find('.tip').exists()).toBe(false)
  })

  it('una tecla ajena no se intercepta y sin etiquetas las flechas no hacen nada', async () => {
    const w = area()
    const edge = area()
    await edge.find('svg').trigger('keydown', { key: 'ArrowLeft' })
    expect(edge.find('.tip strong').text()).toBe('mar')
    const other = new KeyboardEvent('keydown', { key: 'a', cancelable: true })
    w.find('svg').element.dispatchEvent(other)
    expect(other.defaultPrevented).toBe(false)
    const empty = area({ labels: [], series: [] })
    await empty.find('svg').trigger('keydown', { key: 'ArrowRight' })
    expect(empty.find('.tip').exists()).toBe(false)
  })
})

describe('NebulaAreaChart puntos aislados', () => {
  it('dibuja un marcador por punto aislado entre huecos', () => {
    const w = mount(NebulaAreaChart, { props: { labels: ['a', 'b', 'c', 'd'], series: [{ name: 'S', data: [1, Number.NaN, 3, Number.POSITIVE_INFINITY] }] } })
    expect(w.findAll('.mark')).toHaveLength(2)
  })

  it('una serie de un solo punto se ve como marcador', () => {
    const w = mount(NebulaAreaChart, { props: { labels: ['a'], series: [{ name: 'S', data: [5] }] } })
    expect(w.findAll('.mark')).toHaveLength(1)
  })

  it('un tramo de varios puntos no añade marcadores', () => {
    const w = mount(NebulaAreaChart, { props: { labels: ['a', 'b'], series: [{ name: 'S', data: [1, 2] }] } })
    expect(w.findAll('.mark')).toHaveLength(0)
  })

  it('el resumen usa el formato numérico regional', () => {
    const w = mount(NebulaAreaChart, { props: { labels: ['a'], series: [{ name: 'S', data: [1234.5] }] } })
    expect(w.find('.sr-only').text()).toContain('1,234.5')
  })
})
