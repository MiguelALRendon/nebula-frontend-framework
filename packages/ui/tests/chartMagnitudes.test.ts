import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaBulletChart from '../src/components/NebulaBulletChart.vue'
import NebulaCalendarHeatmap from '../src/components/NebulaCalendarHeatmap.vue'
import NebulaChartLegend from '../src/components/NebulaChartLegend.vue'
import NebulaComboChart from '../src/components/NebulaComboChart.vue'
import NebulaFunnelChart from '../src/components/NebulaFunnelChart.vue'
import NebulaGaugeChart from '../src/components/NebulaGaugeChart.vue'
import NebulaHeatmapChart from '../src/components/NebulaHeatmapChart.vue'
import NebulaHorizontalBarChart from '../src/components/NebulaHorizontalBarChart.vue'
import NebulaLineChart from '../src/components/NebulaLineChart.vue'
import NebulaRadarChart from '../src/components/NebulaRadarChart.vue'
import NebulaScatterChart from '../src/components/NebulaScatterChart.vue'
import NebulaStackedBarChart from '../src/components/NebulaStackedBarChart.vue'
import NebulaTreemapChart from '../src/components/NebulaTreemapChart.vue'
import NebulaWaterfallChart from '../src/components/NebulaWaterfallChart.vue'
import { resetChartWarnings } from '../src/utils/chartScale'
import { MAX_TREEMAP_DEPTH } from '../src/utils/treemapLayout'

enableAutoUnmount(afterEach)

const HUGE = 1e308
const TINY = 1e-320
let errors: ReturnType<typeof vi.spyOn>
let warns: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  resetChartWarnings()
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  warns = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  errors.mockRestore()
  warns.mockRestore()
})

const clean = (view: ReturnType<typeof mount>) => {
  const html = view.html()
  expect(html).not.toContain('NaN')
  expect(html).not.toContain('Infinity')
  expect(view.findAll('rect').every((rect) => !rect.attributes('height')?.startsWith('-') && !rect.attributes('width')?.startsWith('-'))).toBe(true)
  expect(errors).not.toHaveBeenCalled()
}

describe('magnitudes extremas', () => {
  it('barras apiladas con 1e308 no dibujan alturas negativas y avisan', () => {
    for (const mode of ['absolute', 'percent']) {
      const view = mount(NebulaStackedBarChart, {
        props: {
          categories: ['A', 'B'],
          mode,
          ariaLabel: 'x',
          series: [
            { id: 's', label: 'S', values: [HUGE, 3] },
            { id: 't', label: 'T', values: [HUGE, 2] },
          ],
        },
      })
      clean(view)
    }
    expect(warns).toHaveBeenCalled()
  })

  it('cascada con 1e308 no dibuja alturas negativas', () => {
    const view = mount(NebulaWaterfallChart, {
      props: {
        ariaLabel: 'x',
        steps: [
          { id: 'a', label: 'A', value: HUGE },
          { id: 'b', label: 'B', value: -HUGE },
          { id: 'c', label: 'C', value: 5 },
        ],
      },
    })
    clean(view)
    expect(warns).toHaveBeenCalled()
  })

  it('el treemap ignora 1e308 y 1e-320 sin alto NaN ni ancho infinito', () => {
    for (const value of [HUGE, TINY]) {
      const view = mount(NebulaTreemapChart, {
        props: {
          ariaLabel: 'x',
          nodes: [
            { id: 'a', label: 'A', value },
            { id: 'b', label: 'B', value: 4 },
          ],
        },
      })
      clean(view)
      expect(view.findAll('rect.tile')).toHaveLength(1)
    }
    expect(
      mount(NebulaTreemapChart, { props: { ariaLabel: 'x', nodes: [{ id: 'a', label: 'A', value: TINY }] } })
        .find('.chart-empty')
        .exists(),
    ).toBe(true)
  })

  it('el treemap con miles de niveles de un solo hijo se monta, se recorta y avisa', () => {
    let node: { id: string; label: string; value: number; children?: unknown[] } = { id: 'leaf', label: 'hoja', value: 10 }
    for (let level = 0; level < 3000; level++) node = { id: `n${level}`, label: 'nivel', value: 10, children: [node] }
    const view = mount(NebulaTreemapChart, { props: { ariaLabel: 'x', nodes: [node as never] } })
    clean(view)
    expect(view.findAll('rect').length).toBeLessThanOrEqual(MAX_TREEMAP_DEPTH)
    expect(view.findAll('rect.tile')).toHaveLength(1)
    expect(warns).toHaveBeenCalledTimes(1)
  })

  it('línea, combinada y dispersión con rangos que desbordan no pintan NaN ni claves inválidas', () => {
    const categories = ['A', 'B', 'C']
    const series = [{ id: 's', label: 'S', values: [-HUGE, 2, HUGE] }]
    clean(mount(NebulaLineChart, { props: { categories, series, ariaLabel: 'x' } }))
    clean(mount(NebulaComboChart, { props: { categories, bars: series, line: { id: 'l', label: 'L', values: [HUGE, -HUGE, 1] }, ariaLabel: 'x' } }))
    clean(
      mount(NebulaScatterChart, {
        props: {
          ariaLabel: 'x',
          points: [
            { id: 'a', x: -HUGE, y: HUGE },
            { id: 'b', x: 1, y: 2, size: HUGE },
            { id: 'c', x: 3, y: 4 },
          ],
        },
      }),
    )
  })

  it('el mapa de calor ignora celdas con 1e308', () => {
    const view = mount(NebulaHeatmapChart, { props: { rows: ['r'], cols: ['a', 'b'], values: [[HUGE, 3]], ariaLabel: 'x' } })
    clean(view)
    expect(view.findAll('rect.blank')).toHaveLength(1)
  })

  describe('las catorce con valores hostiles', () => {
    const evil = [HUGE, -HUGE, TINY, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]
    const cases: [string, () => ReturnType<typeof mount>][] = [
      [
        'línea',
        () =>
          mount(NebulaLineChart, { props: { categories: ['a', 'b', 'c', 'd', 'e', 'f'], series: [{ id: 's', label: 'S', values: evil }], ariaLabel: 'x' } }),
      ],
      [
        'apilada',
        () =>
          mount(NebulaStackedBarChart, {
            props: { categories: ['a', 'b', 'c', 'd', 'e', 'f'], series: [{ id: 's', label: 'S', values: evil }], ariaLabel: 'x' },
          }),
      ],
      [
        'barras horizontales',
        () => mount(NebulaHorizontalBarChart, { props: { items: evil.map((value, index) => ({ id: `i${index}`, label: 'I', value })), ariaLabel: 'x' } }),
      ],
      [
        'combinada',
        () =>
          mount(NebulaComboChart, {
            props: {
              categories: ['a', 'b', 'c', 'd', 'e', 'f'],
              bars: [{ id: 'b', label: 'B', values: evil }],
              line: { id: 'l', label: 'L', values: [...evil].reverse() },
              ariaLabel: 'x',
            },
          }),
      ],
      [
        'medidor',
        () =>
          mount(NebulaGaugeChart, {
            props: { value: HUGE, min: -HUGE, max: HUGE, target: TINY, thresholds: evil.map((upTo, index) => ({ upTo, label: `T${index}` })), ariaLabel: 'x' },
          }),
      ],
      ['embudo', () => mount(NebulaFunnelChart, { props: { stages: evil.map((value, index) => ({ id: `e${index}`, label: 'E', value })), ariaLabel: 'x' } })],
      [
        'cascada',
        () => mount(NebulaWaterfallChart, { props: { steps: evil.map((value, index) => ({ id: `p${index}`, label: 'P', value })), ariaLabel: 'x' } }),
      ],
      [
        'bala',
        () =>
          mount(NebulaBulletChart, { props: { value: -HUGE, target: HUGE, ranges: evil.map((upTo, index) => ({ upTo, label: `R${index}` })), label: 'x' } }),
      ],
      ['calor', () => mount(NebulaHeatmapChart, { props: { rows: ['r'], cols: ['a', 'b', 'c', 'd', 'e', 'f'], values: [evil], ariaLabel: 'x' } })],
      ['treemap', () => mount(NebulaTreemapChart, { props: { nodes: evil.map((value, index) => ({ id: `n${index}`, label: 'N', value })), ariaLabel: 'x' } })],
      [
        'radar',
        () =>
          mount(NebulaRadarChart, {
            props: { axes: ['a', 'b', 'c', 'd', 'e', 'f'], max: HUGE, series: [{ id: 's', label: 'S', values: evil }], ariaLabel: 'x' },
          }),
      ],
      [
        'dispersión',
        () =>
          mount(NebulaScatterChart, {
            props: { points: evil.map((value, index) => ({ id: `p${index}`, x: value, y: evil[(index + 1) % evil.length], size: value })), ariaLabel: 'x' },
          }),
      ],
      [
        'calendario',
        () =>
          mount(NebulaCalendarHeatmap, {
            props: { year: 2025, days: evil.map((value, index) => ({ date: `2025-01-0${index + 1}`, value })), ariaLabel: 'x' },
          }),
      ],
      ['leyenda', () => mount(NebulaChartLegend, { props: { items: evil.map((_, index) => ({ id: `l${index}`, label: 'L' })), modelValue: ['l0'] } })],
    ]

    it.each(cases)('%s no pinta NaN, Infinity ni medidas negativas', (_, build) => {
      clean(build())
    })
  })
})
