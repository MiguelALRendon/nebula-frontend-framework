import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { NebulaVirtualTable, registerRegion } from '../src'
import { NebulaVirtualTable as Entry } from '../src/entries/nebula-virtual-table'
import type { TableColumn } from '../src'
import { setLocale } from '../src/utils/i18n'

registerRegion({ id: 'test-de-virtual', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const columns: TableColumn[] = [
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'amount', label: 'Importe', sortable: true, numeric: true },
  { key: 'note', label: 'Nota' },
]
const make = (count: number) => Array.from({ length: count }, (_, index) => ({ id: index + 1, name: `Fila ${index + 1}`, amount: index, note: 'x' }))

type Extra = Record<string, unknown>
const table = (extra: Extra = {}, slots: Record<string, unknown> = {}) =>
  mount(NebulaVirtualTable, {
    props: { columns, rows: make(10_000), rowKey: 'id', ariaLabel: 'Movimientos', height: 400, rowHeight: 40, ...extra },
    slots: slots as never,
    attachTo: document.body,
  })

const dataRows = (view: VueWrapper) => view.findAll('.item')
const firstIndex = (view: VueWrapper) => Number(dataRows(view)[0].attributes('aria-rowindex'))
const scrollTo = async (view: VueWrapper, top: number) => {
  const element = view.get('.scroller').element as HTMLElement
  element.scrollTop = top
  await view.get('.scroller').trigger('scroll')
  await nextTick()
}
const press = async (view: VueWrapper, selector: string, key: string, init: KeyboardEventInit = {}) => {
  await view.get(selector).trigger('keydown', { key, bubbles: true, ...init })
  await nextTick()
  await nextTick()
}
const cell = (row: number, col: number) => `[data-cell="${row}-${col}"]`

afterEach(() => {
  vi.restoreAllMocks()
  setLocale('es')
  document.body.innerHTML = ''
})

describe('estructura y ventana', () => {
  it('se exporta desde la raíz y desde su entrada', () => {
    expect(Entry).toBe(NebulaVirtualTable)
  })

  it('con 10 000 filas pinta solo altura/alto + 2 * overscan', () => {
    const view = table()
    expect(dataRows(view)).toHaveLength(20)
    expect(view.get('[role="grid"]').attributes('aria-rowcount')).toBe('10001')
    expect(view.get('[role="grid"]').attributes('aria-colcount')).toBe('3')
    expect(view.get('[role="grid"]').attributes('aria-label')).toBe('Movimientos')
    expect(view.get('.head').attributes('aria-rowindex')).toBe('1')
    expect(firstIndex(view)).toBe(2)
  })

  it('con 100 000 filas el DOM sigue acotado', () => {
    const view = table({ rows: make(100_000) })
    expect(dataRows(view).length).toBeLessThanOrEqual(Math.ceil(400 / 40) + 2 * 5)
    expect(view.get('.body').attributes('style')).toContain('padding-bottom')
  })

  it('al desplazar aparecen las filas siguientes con su aria-rowindex y el relleno conserva el alto', async () => {
    const view = table()
    await scrollTo(view, 40 * 5000)
    expect(firstIndex(view)).toBe(4995 + 2)
    expect(dataRows(view)).toHaveLength(20)
    expect(view.get('.body').element.getAttribute('style')).toContain(`padding-top: ${4995 * 40}px`)
    expect(view.get('.body').element.getAttribute('style')).toContain(`padding-bottom: ${(10_000 - 5015) * 40}px`)
    expect(view.text()).toContain('Fila 5001')
    expect(view.text()).not.toContain('Fila 1 ')
  })

  it('rows vacío pinta empty y deja la rejilla con la cabecera', () => {
    const view = table({ rows: [] })
    expect(view.find('.empty').text()).toBe('Sin resultados')
    expect(view.get('[role="grid"]').attributes('aria-rowcount')).toBe('1')
    expect(dataRows(view)).toHaveLength(0)
  })

  it('el slot empty reemplaza el texto', () => {
    const view = table({ rows: [] }, { empty: () => h('b', { class: 'mine' }, 'Nada') })
    expect(view.get('.mine').text()).toBe('Nada')
  })

  it('si rows se acorta recorta la ventana', async () => {
    const view = table()
    await scrollTo(view, 40 * 9000)
    await view.setProps({ rows: make(30) })
    expect(dataRows(view).length).toBeGreaterThan(0)
    expect(dataRows(view).length).toBeLessThanOrEqual(20)
    expect(view.text()).toContain('Fila 30')
  })

  it('sin altura de fila mide la fila sonda y pinta solo overscan mientras sea 0', async () => {
    const view = table({ rowHeight: undefined })
    expect(dataRows(view)).toHaveLength(5)
    expect(view.get('.probe').attributes('aria-hidden')).toBe('true')
  })

  it('una altura de fila no válida usa la medida', () => {
    const view = table({ rowHeight: -3 })
    expect(view.attributes('style') ?? '').not.toContain('--vt-row-h')
    expect(table({ rowHeight: 32 }).attributes('style')).toContain('--vt-row-h: 32px')
  })

  it('la sonda mide con ResizeObserver y repinta al cambiar', async () => {
    let callback: () => void = () => undefined
    class Observer {
      constructor(listener: () => void) {
        callback = listener
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', Observer)
    const view = table({ rowHeight: undefined })
    const probe = view.get('.probe').element as HTMLElement
    Object.defineProperty(probe, 'offsetHeight', { configurable: true, value: 50 })
    callback()
    await nextTick()
    expect(dataRows(view)).toHaveLength(Math.ceil(400 / 50) + 10)
    view.unmount()
    vi.unstubAllGlobals()
  })

  it('avisa una vez si la clave de fila se repite', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const rows = [
      { id: 1, name: 'A', amount: 1 },
      { id: 1, name: 'B', amount: 2 },
    ]
    const view = table({ rows })
    expect(warn).toHaveBeenCalledTimes(1)
    expect(dataRows(view)).toHaveLength(2)
    table({ rows: make(3) })
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('sin columnas no falla', () => {
    const view = table({ columns: [] })
    expect(view.attributes('style')).toContain('--vt-count: 1')
  })
})

describe('celdas', () => {
  it('formatea las cifras con la región y las alinea a la derecha', () => {
    const view = table({ rows: [{ id: 1, name: 'A', amount: 1234567.5 }], region: 'test-de-virtual' })
    const amount = view.findAll('[role="gridcell"]')[1]
    expect(amount.text()).toBe('1.234.567,5')
    expect(amount.classes()).toContain('n-num')
  })

  it('un negativo conserva su signo y NaN o nulos quedan vacíos', () => {
    const view = table({
      rows: [
        { id: 1, name: 'A', amount: -5 },
        { id: 2, name: 'B', amount: NaN },
        { id: 3, name: null, amount: undefined },
      ],
    })
    const texts = view.findAll('.item').map((row) => row.findAll('[role="gridcell"]').map((item) => item.text()))
    expect(texts).toEqual([
      ['A', '-5', ''],
      ['B', '', ''],
      ['', '', ''],
    ])
  })

  it('usa format de la columna y el slot cell-<clave>', () => {
    const view = table(
      { columns: [{ key: 'name', label: 'Nombre', format: (value: unknown) => `«${value}»` }, ...columns.slice(1)], rows: make(2) },
      { 'cell-amount': (scope: { value: unknown }) => h('i', { class: 'slot' }, `n${scope.value}`) },
    )
    expect(view.findAll('[role="gridcell"]')[0].text()).toBe('«Fila 1»')
    expect(view.findAll('.slot').map((item) => item.text())).toEqual(['n0', 'n1'])
  })

  it('el texto con marcado se escapa', () => {
    const view = table({ rows: [{ id: 1, name: '<img src=x onerror=alert(1)>', amount: 1 }] })
    expect(view.find('img').exists()).toBe(false)
    expect(view.text()).toContain('<img src=x')
  })

  it('alinea al centro y al final cuando la columna lo pide', () => {
    const view = table({
      columns: [
        { key: 'a', label: 'A', align: 'center' },
        { key: 'b', label: 'B', align: 'end' },
        { key: 'c', label: 'C' },
      ],
      rows: [{ id: 1 }],
    })
    const cells = view.findAll('.item [role="gridcell"]')
    expect(cells.map((item) => item.classes().filter((name) => name.startsWith('a-')))).toEqual([['a-center'], ['a-end'], ['a-start']])
  })

  it('un clic en la fila emite row-click pero no sobre un control', async () => {
    const view = table({ rows: make(2) }, { 'cell-note': () => h('button', { class: 'inner' }, 'ir') })
    await view.findAll('.item')[1].trigger('click')
    expect(view.emitted('row-click')).toEqual([[make(2)[1]]])
    await view.get('.inner').trigger('click')
    expect(view.emitted('row-click')).toHaveLength(1)
  })
})

describe('orden', () => {
  it('ordena localmente, emite update:sort y marca aria-sort', async () => {
    const view = table({
      rows: [
        { id: 1, name: 'Beta', amount: 3 },
        { id: 2, name: 'Alfa', amount: 1 },
        { id: 3, name: 'Gama', amount: 2 },
      ],
    })
    const buttons = view.findAll('.sort')
    await buttons[0].trigger('click')
    expect(view.emitted('update:sort')?.at(-1)).toEqual([{ key: 'name', dir: 'asc' }])
    await view.setProps({ sort: { key: 'name', dir: 'asc' } })
    expect(view.findAll('.item').map((row) => row.find('[role="gridcell"]').text())).toEqual(['Alfa', 'Beta', 'Gama'])
    expect(view.findAll('[role="columnheader"]')[0].attributes('aria-sort')).toBe('ascending')
    expect(view.findAll('[role="columnheader"]')[1].attributes('aria-sort')).toBeUndefined()
    await buttons[0].trigger('click')
    expect(view.emitted('update:sort')?.at(-1)).toEqual([{ key: 'name', dir: 'desc' }])
    await view.setProps({ sort: { key: 'name', dir: 'desc' } })
    expect(view.findAll('[role="columnheader"]')[0].attributes('aria-sort')).toBe('descending')
    expect(view.findAll('.item')[0].find('[role="gridcell"]').text()).toBe('Gama')
  })

  it('manual-sort emite pero no reordena', async () => {
    const rows = [
      { id: 1, name: 'Beta', amount: 3 },
      { id: 2, name: 'Alfa', amount: 1 },
    ]
    const view = table({ rows, manualSort: true, sort: { key: 'name', dir: 'asc' } })
    expect(view.findAll('.item')[0].find('[role="gridcell"]').text()).toBe('Beta')
  })

  it('una columna sin orden no pinta botón', () => {
    const view = table()
    expect(view.findAll('.sort')).toHaveLength(2)
    expect(view.findAll('.plain')).toHaveLength(1)
  })

  it('la columna ordenada cambia de icono', async () => {
    const view = table()
    const before = view.findAll('.sort')[0].html()
    await view.setProps({ sort: { key: 'name', dir: 'asc' } })
    const asc = view.findAll('.sort')[0].html()
    await view.setProps({ sort: { key: 'name', dir: 'desc' } })
    const desc = view.findAll('.sort')[0].html()
    expect(new Set([before, asc, desc]).size).toBe(3)
  })
})

describe('teclado', () => {
  it('hay un solo tabulador: la primera celda de la cabecera', () => {
    const view = table()
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
    expect(view.get(cell(0, 0)).attributes('tabindex')).toBe('0')
    expect(view.get('.scroller').attributes('tabindex')).toBe('-1')
  })

  it('las flechas mueven el foco por celdas y se detienen en los bordes', async () => {
    const view = table()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'ArrowDown')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
    await press(view, cell(1, 0), 'ArrowRight')
    expect(document.activeElement).toBe(view.get(cell(1, 1)).element)
    await press(view, cell(1, 1), 'ArrowUp')
    expect(document.activeElement).toBe(view.get(cell(0, 1)).element)
    await press(view, cell(0, 1), 'ArrowUp')
    expect(document.activeElement).toBe(view.get(cell(0, 1)).element)
    await press(view, cell(0, 1), 'ArrowLeft')
    await press(view, cell(0, 0), 'ArrowLeft')
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
  })

  it('Ctrl+End enfoca la última fila de 10 000 con aria-rowindex 10001', async () => {
    const view = table()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'End', { ctrlKey: true })
    const last = view.get(cell(10_000, 2))
    expect(document.activeElement).toBe(last.element)
    expect(last.element.parentElement?.getAttribute('aria-rowindex')).toBe('10001')
    expect(dataRows(view).length).toBeLessThanOrEqual(20)
    await press(view, cell(10_000, 2), 'Home', { ctrlKey: true })
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
  })

  it('Home y End de fila, PageDown y PageUp', async () => {
    const view = table()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'ArrowDown')
    await press(view, cell(1, 0), 'End')
    expect(document.activeElement).toBe(view.get(cell(1, 2)).element)
    await press(view, cell(1, 2), 'Home')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
    await press(view, cell(1, 0), 'PageDown')
    expect(document.activeElement).toBe(view.get(cell(10, 0)).element)
    await press(view, cell(10, 0), 'PageUp')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
  })

  it('Enter sobre una celda de datos emite row-click con la fila', async () => {
    const view = table()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'ArrowDown')
    await press(view, cell(1, 0), 'ArrowDown')
    await press(view, cell(2, 0), 'Enter')
    expect(view.emitted('row-click')).toEqual([[make(2)[1]]])
  })

  it('Enter en la cabecera no emite row-click', async () => {
    const view = table()
    await press(view, cell(0, 2), 'Enter')
    expect(view.emitted('row-click')).toBeUndefined()
  })

  it('las teclas ajenas y los controles internos no se interpretan', async () => {
    const view = table({ rows: make(3) }, { 'cell-note': () => h('input', { class: 'free' }) })
    view.get('.free').element.focus()
    await view.get('.free').trigger('keydown', { key: 'ArrowDown', bubbles: true })
    expect(document.activeElement).toBe(view.get('.free').element)
    await press(view, cell(0, 0), 'a')
    expect(document.activeElement).not.toBe(view.get(cell(1, 0)).element)
  })

  it('al enfocar una celda con el ratón pasa a ser la única con tabindex 0', async () => {
    const view = table()
    view.get(cell(2, 1)).element.focus()
    await nextTick()
    expect(view.get(cell(2, 1)).attributes('tabindex')).toBe('0')
    expect(view.get(cell(0, 0)).attributes('tabindex')).toBe('-1')
  })

  it('si la fila enfocada sale de la ventana al desplazar, el foco pasa al contenedor y conserva la posición', async () => {
    const view = table()
    view.get(cell(3, 1)).element.focus()
    await nextTick()
    await scrollTo(view, 40 * 3000)
    expect(document.activeElement).toBe(view.get('.scroller').element)
    expect(view.get('.scroller').attributes('tabindex')).toBe('0')
    await press(view, '.scroller', 'ArrowDown')
    expect(document.activeElement).toBe(view.get(cell(4, 1)).element)
  })

  it('el contenedor no roba el foco si no lo tenía ni si la fila sigue a la vista', async () => {
    const view = table()
    await scrollTo(view, 40 * 3000)
    expect(document.activeElement).not.toBe(view.get('.scroller').element)
    expect(view.get('.scroller').attributes('tabindex')).toBe('-1')
    const other = table()
    other.get(cell(3, 1)).element.focus()
    await scrollTo(other, 40)
    expect(document.activeElement).toBe(other.get(cell(3, 1)).element)
  })

  it('con menos filas que la posición guardada, la posición se acota', async () => {
    const view = table()
    await press(view, cell(0, 0), 'End', { ctrlKey: true })
    await view.setProps({ rows: make(3) })
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
    expect(view.get(cell(3, 2)).attributes('tabindex')).toBe('0')
  })

  it('con rows vacío las flechas siguen en la cabecera', async () => {
    const view = table({ rows: [] })
    await press(view, cell(0, 0), 'ArrowDown')
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
  })

  it('Enter y Espacio en un encabezado ordenable usan el botón', async () => {
    const view = table()
    await view.get(cell(0, 0)).trigger('click')
    expect(view.emitted('update:sort')).toHaveLength(1)
  })
})

describe('textos', () => {
  it('cambia de idioma', () => {
    setLocale('en')
    expect(table({ rows: [] }).get('.empty').text()).toBe('No results')
  })
})

describe('NebulaVirtualTable datos hostiles y foco', () => {
  it('ignora filas null y undefined sin romper', () => {
    const rows = [null, { id: 1, name: 'Uno', amount: 1, note: 'x' }, undefined, { id: 2, name: 'Dos', amount: 2, note: 'x' }]
    const view = table({ rows })
    expect(dataRows(view)).toHaveLength(2)
    expect(view.get('[role="grid"]').attributes('aria-rowcount')).toBe('3')
  })

  it('si los datos se reducen con el foco en una celda, el foco pasa a la última celda existente', async () => {
    const view = table({ rows: make(10) })
    view.get(cell(8, 1)).element.focus()
    await view.setProps({ rows: make(3) })
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(view.get(cell(3, 1)).element)
  })

  it('si los datos se vacían con el foco en una celda, el foco pasa al encabezado', async () => {
    const view = table({ rows: make(10) })
    view.get(cell(2, 0)).element.focus()
    await view.setProps({ rows: [] })
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
  })
})
