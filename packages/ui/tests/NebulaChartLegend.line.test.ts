import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computed, defineComponent, h, ref } from 'vue'
import NebulaChartLegend from '../src/components/NebulaChartLegend.vue'
import NebulaLineChart from '../src/components/NebulaLineChart.vue'

enableAutoUnmount(afterEach)

const series = [
  { id: 'a', label: 'Ventas', values: [1, 2, 3] },
  { id: 'b', label: 'Costos', values: [3, 2, 1] },
  { id: 'c', label: 'Margen', values: [2, 2, 2] },
]
const Composed = defineComponent({
  setup() {
    const active = ref(['a', 'b', 'c'])
    const hidden = computed(() => series.map((entry) => entry.id).filter((id) => !active.value.includes(id)))
    return () => [
      h(NebulaChartLegend, { items: series, modelValue: active.value, 'onUpdate:modelValue': (value: string[]) => (active.value = value) }),
      h(NebulaLineChart, { categories: ['1', '2', '3'], series, hiddenIds: hidden.value, ariaLabel: 'Series' }),
    ]
  },
})
const strokes = (view: ReturnType<typeof mount>) => view.findAll('polyline').map((line) => (line.element as SVGElement).style.stroke)

describe('NebulaChartLegend con NebulaLineChart', () => {
  it('desactivar una serie la quita de la gráfica y las demás conservan su color', async () => {
    const view = mount(Composed)
    const before = strokes(view)
    expect(before).toHaveLength(3)
    await view.findAll('button.legend-item')[0].trigger('click')
    expect(view.findAll('polyline')).toHaveLength(2)
    expect(strokes(view)).toEqual(before.slice(1))
    expect(view.findAll('button.legend-item')[0].attributes('aria-pressed')).toBe('false')
  })

  it('volver a activar la serie la devuelve a la gráfica con su color', async () => {
    const view = mount(Composed)
    const before = strokes(view)
    await view.findAll('button.legend-item')[1].trigger('click')
    await view.findAll('button.legend-item')[1].trigger('click')
    expect(strokes(view)).toEqual(before)
  })

  it('desactivar todas deja la gráfica vacía y reactivar la restituye', async () => {
    const view = mount(Composed)
    for (const index of [0, 1, 2]) await view.findAll('button.legend-item')[index].trigger('click')
    expect(view.find('.chart-empty').exists()).toBe(true)
    await view.findAll('button.legend-item')[2].trigger('click')
    expect(view.findAll('polyline')).toHaveLength(1)
  })
})
