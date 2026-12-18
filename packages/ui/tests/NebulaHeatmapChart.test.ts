import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaHeatmapChart from '../src/components/NebulaHeatmapChart.vue'
import { NebulaHeatmapChart as Exported } from '../src/index'
import { rampColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const rows = ['Lun', 'Mar', 'Mié']
const cols = ['Mañana', 'Tarde', 'Noche', 'Madrugada']
const values = [
  [3, 8, 1, 0],
  [5, 13, 9, 2],
  [1, 4, 21, 6],
]
const heat = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaHeatmapChart, { props: { rows, cols, values, ariaLabel: 'Actividad', ...props }, ...options })
const cells = (view: ReturnType<typeof heat>) => view.findAll('rect.cell')
const fillOf = (view: ReturnType<typeof heat>, index: number) => (cells(view)[index].element as SVGElement).style.fill

describe('NebulaHeatmapChart', () => {
  it('sin filas o sin columnas muestra el estado vacío', () => {
    for (const props of [{ rows: [] }, { cols: [] }, { rows: [], cols: [], values: [] }]) {
      const view = heat(props)
      expect(view.find('.chart-empty').text()).toBe('Sin datos para mostrar')
      expect(view.find('svg').exists()).toBe(false)
      expect(view.find('table').exists()).toBe(false)
    }
  })

  it('una matriz de 3 por 4 dibuja 12 celdas con intensidad proporcional', () => {
    const view = heat()
    expect(cells(view)).toHaveLength(12)
    expect(fillOf(view, 10)).toBe(rampColor(1))
    expect(fillOf(view, 3)).toBe(rampColor(0))
    expect(fillOf(view, 5)).toBe(rampColor(13 / 21))
  })

  it('las celdas nulas, ausentes o no finitas quedan vacías y sin NaN', () => {
    const view = heat({
      values: [[3, null, Number.NaN, 0], [5]],
    })
    expect(view.html()).not.toContain('NaN')
    const blanks = view.findAll('rect.blank')
    expect(blanks).toHaveLength(12 - 3)
    expect(fillOf(view, 1)).toBe('transparent')
    expect(blanks[0].attributes('aria-label')).toBe('Lun, Tarde: Sin datos')
  })

  it('todos los valores iguales no dividen entre cero', () => {
    const view = heat({ rows: ['A'], cols: ['1', '2'], values: [[5, 5]] })
    expect(fillOf(view, 0)).toBe(rampColor(1))
    expect(view.html()).not.toContain('NaN')
  })

  it('una sola celda funciona y todo nulo no lanza', () => {
    const one = heat({ rows: ['A'], cols: ['1'], values: [[42]] })
    expect(cells(one)).toHaveLength(1)
    const none = heat({ rows: ['A'], cols: ['1'], values: [[null]] })
    expect(none.find('rect.blank').exists()).toBe(true)
    expect(heat({ values: [] }).findAll('rect.blank')).toHaveLength(12)
  })

  it('cellColors manda sobre la rampa y 8 colores propios se conservan', () => {
    const colors = Array.from({ length: 8 }, (_, index) => `rgb(${index} 20 30)`)
    const view = heat({
      rows: ['A', 'B'],
      cols: ['1', '2', '3', '4'],
      values: [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ],
      cellColors: [colors.slice(0, 4), [...colors.slice(4, 7), '  ']],
    })
    const fills = cells(view).map((cell) => (cell.element as SVGElement).style.fill)
    expect(fills.slice(0, 7)).toEqual(colors.slice(0, 7))
    expect(fills[7]).toBe(rampColor(1))
    expect(new Set(fills).size).toBe(8)
  })

  it('cada celda es un botón con nombre y hay una sola parada de tabulación', () => {
    const view = heat()
    const stops = cells(view).filter((cell) => cell.attributes('tabindex') === '0')
    expect(stops).toHaveLength(1)
    expect(cells(view)[0].attributes('role')).toBe('button')
    expect(cells(view)[5].attributes('aria-label')).toBe(`Mar, Tarde: ${formatNumber(13)}`)
    expect(view.attributes('role')).toBe('group')
  })

  it('el clic y Enter emiten fila y columna, y una celda vacía no emite', async () => {
    const view = heat({ values: [[null, 8]], rows: ['A'], cols: ['1', '2'] })
    await cells(view)[1].trigger('click')
    await cells(view)[1].trigger('keydown', { key: 'Enter' })
    await cells(view)[1].trigger('keydown', { key: ' ' })
    await cells(view)[0].trigger('click')
    await cells(view)[0].trigger('keydown', { key: 'Enter' })
    expect(view.emitted('select')).toEqual([[{ row: 0, col: 1 }], [{ row: 0, col: 1 }], [{ row: 0, col: 1 }]])
  })

  it('izquierda y derecha mueven una celda y arriba y abajo una fila', async () => {
    const view = heat({}, { attachTo: document.body })
    const focus = async (index: number, key: string) => {
      await cells(view)[index].trigger('keydown', { key })
      await view.vm.$nextTick()
      return cells(view).findIndex((cell) => cell.element === document.activeElement)
    }
    expect(await focus(0, 'ArrowRight')).toBe(1)
    expect(await focus(1, 'ArrowDown')).toBe(5)
    expect(await focus(5, 'ArrowLeft')).toBe(4)
    expect(await focus(4, 'ArrowUp')).toBe(0)
    expect(await focus(0, 'End')).toBe(11)
    expect(await focus(11, 'Home')).toBe(0)
    view.unmount()
  })

  it('el foco y el puntero abren el tooltip y Escape o salir lo cierran', async () => {
    const view = heat()
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cells(view)[5].trigger('focus')
    expect(view.find('.chart-tip').text()).toContain(formatNumber(13))
    expect(view.find('.chart-tip .n-num').exists()).toBe(true)
    await cells(view)[5].trigger('keydown', { key: 'Escape' })
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cells(view)[3].trigger('pointerenter')
    expect(view.find('.chart-tip').text()).toContain(formatNumber(0))
    await cells(view)[3].trigger('pointerleave')
    expect(view.find('.chart-tip').exists()).toBe(false)
    await cells(view)[0].trigger('focus')
    await cells(view)[0].trigger('blur')
    expect(view.find('.chart-tip').exists()).toBe(false)
  })

  it('una celda vacía muestra «Sin datos» en el tooltip y el slot lo sustituye', async () => {
    const view = heat({ rows: ['A'], cols: ['1'], values: [[null]] })
    await cells(view)[0].trigger('focus')
    expect(view.find('.chart-tip').text()).toContain('Sin datos')
    const custom = mount(NebulaHeatmapChart, {
      props: { rows, cols, values, ariaLabel: 'x' },
      slots: { tooltip: '<template #tooltip="{ row, col }"><i class="mine">{{ row }}-{{ col }}</i></template>' },
    })
    await custom.findAll('rect.cell')[6].trigger('focus')
    expect(custom.find('.mine').text()).toBe('1-2')
  })

  it('la tabla oculta lista filas, columnas y valores y permite elegir', async () => {
    const view = heat({ values: [[1, null, 3, 4], [], [1]] })
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Fila', ...cols])
    expect(view.findAll('tbody tr')).toHaveLength(3)
    expect(view.findAll('tbody button')).toHaveLength(4)
    await view.findAll('tbody button')[2].trigger('click')
    expect(view.emitted('select')).toEqual([[{ row: 0, col: 3 }]])
  })

  it('formatea con la región y traduce al inglés', () => {
    const view = heat(
      { values: [[1234.5, 1, 1, 1]], rows: ['A'], region: 'us' },
      { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } },
    )
    expect(view.findAll('tbody td')[0].text()).toBe(formatNumber(1234.5, {}, { region: 'us' }))
    expect(view.find('thead th').text()).toBe('Row')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaHeatmapChart)
  })
})
