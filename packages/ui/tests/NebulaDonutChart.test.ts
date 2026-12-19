import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaDonutChart from '../src/charts/NebulaDonutChart.vue'
import { resetChartWarnings } from '../src/utils/chartScale'

enableAutoUnmount(afterEach)

describe('NebulaDonutChart', () => {
  const ITEMS = [
    { label: 'Activos', value: 30, color: 'var(--p-500)' },
    { label: 'Pausados', value: 10, color: 'var(--s-600)' },
  ]

  it('nombra la distribución y reparte la circunferencia por valor', () => {
    const w = mount(NebulaDonutChart, { props: { items: ITEMS, center: '40', sub: 'total' } })
    expect(w.find('svg').attributes('aria-label')).toBe('Distribución: Activos 30, Pausados 10')
    const segs = w.findAll('.seg')
    const circumference = 2 * Math.PI * 54
    expect(Number(segs[0].attributes('stroke-dasharray')!.split(' ')[0])).toBeCloseTo(circumference * 0.75 - 5)
    expect(Number(segs[1].attributes('stroke-dashoffset'))).toBeCloseTo(-circumference * 0.75)
    expect(segs[1].attributes('style')).toContain('animation-delay: 120ms')
    expect(w.find('.big').text()).toBe('40')
    expect(w.find('.sub').text()).toBe('total')
    expect(w.find('svg').attributes('style')).toContain('width: var(--donut-size)')
  })

  it('un segmento muy pequeño no tiene longitud negativa', () => {
    const w = mount(NebulaDonutChart, {
      props: {
        items: [
          { label: 'a', value: 1000, color: 'x' },
          { label: 'b', value: 0.001, color: 'y' },
        ],
        size: 90,
      },
    })
    expect(w.findAll('.seg')[1].attributes('stroke-dasharray')!.startsWith('0 ')).toBe(true)
    expect(w.find('svg').attributes('style')).toContain('width: 90px')
  })

  it('al pasar sobre un segmento o su leyenda destaca su valor y atenúa el resto', async () => {
    const w = mount(NebulaDonutChart, { props: { items: ITEMS, center: '40', sub: 'total' } })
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

describe('NebulaDonutChart datos raros', () => {
  it.each([
    ['sin elementos', []],
    [
      'total cero',
      [
        { label: 'a', value: 0 },
        { label: 'b', value: 0 },
      ],
    ],
    [
      'valores no numéricos',
      [
        { label: 'a', value: Number.NaN },
        { label: 'b', value: 4 },
      ],
    ],
    [
      'negativos',
      [
        { label: 'a', value: -4 },
        { label: 'b', value: 4 },
      ],
    ],
  ])('%s no produce NaN en los segmentos', (_case, items) => {
    const w = mount(NebulaDonutChart, { props: { items } })
    expect(w.html()).not.toContain('NaN')
    for (const seg of w.findAll('.seg')) expect(seg.attributes('stroke-dasharray')).toMatch(/^\d/)
  })

  it('el color es opcional: sin él cicla la paleta y uno propio manda', () => {
    const w = mount(NebulaDonutChart, {
      props: {
        items: [
          { label: 'a', value: 1 },
          { label: 'b', value: 1 },
          { label: 'c', value: 1, color: 'red' },
        ],
      },
    })
    expect(w.findAll('.seg').map((seg) => seg.attributes('stroke'))).toEqual(['var(--link)', 'var(--info-ic)', 'red'])
    expect(w.findAll('.leg i')[0].attributes('style')).toContain('var(--link)')
  })

  it('los valores de la leyenda son tabulares', () => {
    expect(
      mount(NebulaDonutChart, { props: { items: [{ label: 'a', value: 1 }] } })
        .find('.leg b')
        .classes(),
    ).toContain('n-num')
  })

  it.each([0, -1, Number.NaN])('un tamaño no válido %s usa el token', (size) => {
    expect(
      mount(NebulaDonutChart, { props: { items: [], size } })
        .find('svg')
        .attributes('style'),
    ).toContain('var(--donut-size)')
  })
})

describe('NebulaDonutChart sin segmentos, teclado y valores no válidos', () => {
  it('con todo en cero no pinta segmentos sueltos', () => {
    const w = mount(NebulaDonutChart, {
      props: {
        items: [
          { label: 'a', value: 0 },
          { label: 'b', value: 0 },
        ],
      },
    })
    expect(w.findAll('.seg')).toHaveLength(0)
  })

  it('un negativo se avisa una vez, no se dibuja y la leyenda dice no válido', () => {
    resetChartWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const items = [
      { label: 'a', value: -4 },
      { label: 'b', value: 4 },
    ]
    const w = mount(NebulaDonutChart, { props: { items } })
    mount(NebulaDonutChart, { props: { items } })
    expect(w.findAll('.seg')).toHaveLength(1)
    expect(w.findAll('.leg b').map((b) => b.text())).toEqual(['no válido', '4'])
    expect(w.find('svg').attributes('aria-label')).toContain('a no válido')
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it('el teclado recorre los segmentos y el foco resalta el valor', async () => {
    const w = mount(NebulaDonutChart, {
      props: {
        items: [
          { label: 'a', value: 1 },
          { label: 'b', value: 3 },
        ],
        center: 'x',
      },
      attachTo: document.body,
    })
    const segs = w.findAll('.seg')
    expect(segs.map((seg) => seg.attributes('tabindex'))).toEqual(['0', '-1'])
    await segs[0].trigger('focus')
    expect(w.find('.sub').text()).toBe('a')
    await segs[0].trigger('keydown', { key: 'ArrowRight' })
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(segs[1].element)
    await segs[1].trigger('blur')
    expect(w.find('.big').text()).toBe('x')
  })

  it('formatea los valores con la región', () => {
    const w = mount(NebulaDonutChart, { props: { items: [{ label: 'a', value: 12345 }] } })
    expect(w.find('.leg b').text()).toBe('12,345')
  })
})
