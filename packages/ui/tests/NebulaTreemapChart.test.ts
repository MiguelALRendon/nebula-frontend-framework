import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaTreemapChart from '../src/components/NebulaTreemapChart.vue'
import { NebulaTreemapChart as Exported } from '../src/index'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const tree = [
  {
    id: 'p',
    label: 'Ventas',
    value: 60,
    children: [
      { id: 'a', label: 'Norte', value: 40 },
      { id: 'b', label: 'Sur', value: 20 },
    ],
  },
  { id: 'q', label: 'Soporte', value: 30 },
  { id: 'r', label: 'Otros', value: 10 },
]
const map = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaTreemapChart, { props: { nodes: tree, ariaLabel: 'Presupuesto', ...props }, ...options })
const tiles = (view: ReturnType<typeof map>) => view.findAll('rect.tile')
const areaOf = (view: ReturnType<typeof map>, label: string) => {
  const tile = tiles(view).find((item) => item.attributes('aria-label')!.startsWith(`${label}:`))!
  return Number(tile.attributes('width')) * Number(tile.attributes('height'))
}

describe('NebulaTreemapChart', () => {
  it('sin nodos, con valores inútiles o sin arreglo muestra el estado vacío', () => {
    for (const nodes of [[], [{ id: 'a', label: 'A', value: 0 }], [{ id: 'a', label: 'A', value: Number.NaN }], undefined as never]) {
      const view = map({ nodes })
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('table').exists()).toBe(false)
    }
  })

  it('las áreas de las hojas son proporcionales y el padre no es interactivo', () => {
    const view = map()
    expect(tiles(view)).toHaveLength(4)
    expect(view.findAll('rect.group')).toHaveLength(1)
    expect(areaOf(view, 'Norte') / areaOf(view, 'Sur')).toBeCloseTo(2, 5)
    expect(areaOf(view, 'Soporte')).toBeGreaterThan(areaOf(view, 'Otros'))
  })

  it('un hijo queda dentro de su padre', () => {
    const view = map()
    const group = view.find('rect.group').attributes()
    const child = tiles(view)
      .find((tile) => tile.attributes('aria-label')!.startsWith('Norte'))!
      .attributes()
    expect(Number(child.x)).toBeGreaterThan(Number(group.x))
    expect(Number(child.y)).toBeGreaterThan(Number(group.y))
    expect(Number(child.x) + Number(child.width)).toBeLessThan(Number(group.x) + Number(group.width))
    expect(Number(child.y) + Number(child.height)).toBeLessThan(Number(group.y) + Number(group.height))
  })

  it('los hijos heredan el color del padre y cada nodo acepta color propio', () => {
    const view = map({
      nodes: [
        {
          id: 'p',
          label: 'P',
          value: 5,
          color: 'rgb(1 2 3)',
          children: [
            { id: 'a', label: 'A', value: 3 },
            { id: 'b', label: 'B', value: 2, color: ' ' },
          ],
        },
        { id: 'q', label: 'Q', value: 5, color: 'rgb(9 9 9)' },
        { id: 'r', label: 'R', value: 4 },
      ],
    })
    const fills = tiles(view).map((tile) => (tile.element as SVGElement).style.fill)
    expect(fills).toContain('rgb(1 2 3)')
    expect(fills).toContain('rgb(9 9 9)')
    expect(fills.filter((fill) => fill === 'rgb(1 2 3)')).toHaveLength(2)
    expect(fills).toContain(seriesColor(2))
    expect((view.find('rect.group').element as SVGElement).style.stroke).toBe('rgb(1 2 3)')
  })

  it('ocho nodos conservan ocho colores distintos', () => {
    const nodes = Array.from({ length: 8 }, (_, index) => ({ id: `n${index}`, label: `N${index}`, value: 10 - index }))
    const fills = tiles(map({ nodes })).map((tile) => (tile.element as SVGElement).style.fill)
    expect(new Set(fills).size).toBe(8)
  })

  it('las etiquetas solo caben en rectángulos grandes y un valor diminuto conserva su proporción', () => {
    const view = map({
      nodes: [
        { id: 'a', label: 'Grande', value: 1000 },
        { id: 'b', label: 'Diminuto', value: 1 },
      ],
    })
    const labels = view.findAll('.tile-label').map((label) => label.text())
    expect(labels).toEqual(['Grande'])
    expect(tiles(view)).toHaveLength(2)
    expect(areaOf(view, 'Grande') / areaOf(view, 'Diminuto')).toBeCloseTo(1000, 3)
  })

  it('cada hoja es un botón con valor y proporción, y hay una sola parada', () => {
    const view = map()
    expect(tiles(view).filter((tile) => tile.attributes('tabindex') === '0')).toHaveLength(1)
    expect(tiles(view)[0].attributes('role')).toBe('button')
    const names = tiles(view).map((tile) => tile.attributes('aria-label'))
    expect(names.some((name) => name!.includes(formatNumber(0.3, { style: 'percent', maximumFractionDigits: 1 })))).toBe(true)
    expect(view.attributes('role')).toBe('group')
  })

  it('el clic, Enter y Espacio emiten el id y las flechas mueven el foco', async () => {
    const view = map({}, { attachTo: document.body })
    await tiles(view)[0].trigger('click')
    await tiles(view)[1].trigger('keydown', { key: 'Enter' })
    await tiles(view)[2].trigger('keydown', { key: ' ' })
    expect(view.emitted('select')).toHaveLength(3)
    await tiles(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(tiles(view)[1].element)
    await tiles(view)[1].trigger('keydown', { key: 'End' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(tiles(view)[3].element)
    view.unmount()
  })

  it('el foco y el puntero muestran el tooltip con cifras tabulares y Escape lo cierra', async () => {
    const view = map()
    expect(view.find('.chart-tip').exists()).toBe(false)
    await tiles(view)[0].trigger('focus')
    expect(view.find('.chart-tip .n-num').exists()).toBe(true)
    await tiles(view)[0].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await tiles(view)[1].trigger('pointerenter')
    expect(view.find('.chart-tip').exists()).toBe(true)
    await tiles(view)[1].trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    await tiles(view)[1].trigger('focus')
    await tiles(view)[1].trigger('blur')
    expect(view.find('.chart-tip').exists()).toBe(false)
    const custom = mount(NebulaTreemapChart, {
      props: { nodes: tree, ariaLabel: 'x' },
      slots: { tooltip: '<template #tooltip="{ id }"><i class="mine">{{ id }}</i></template>' },
    })
    await custom.findAll('rect.tile')[0].trigger('focus')
    expect(custom.find('.mine').exists()).toBe(true)
  })

  it('la tabla oculta lista las hojas con su proporción y permite elegir', async () => {
    const view = map({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Item', 'Value', 'Share'])
    expect(view.findAll('tbody tr')).toHaveLength(4)
    await view.findAll('tbody button')[0].trigger('click')
    expect(view.emitted('select')).toHaveLength(1)
  })

  it('formatea con la región', async () => {
    const view = map({ region: 'us', nodes: [{ id: 'a', label: 'A', value: 1234.5 }] })
    await tiles(view)[0].trigger('focus')
    expect(view.find('.chart-tip').text()).toContain(formatNumber(1234.5, {}, { region: 'us' }))
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaTreemapChart)
  })
})
