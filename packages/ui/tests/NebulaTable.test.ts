import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { NebulaTable, registerRegion } from '../src'
import type { TableColumn } from '../src'
import { setLocale } from '../src/utils/i18n'
import { toggle, toggleAll } from '../src/utils/choice'
import { cellText, nextSort, rowIds, sortRows, uniqueKeys } from '../src/utils/table'

registerRegion({ id: 'test-de-table', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const columns: TableColumn[] = [
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'amount', label: 'Importe', sortable: true, numeric: true },
  { key: 'state', label: 'Estado', align: 'center' },
]
const rows = [
  { id: 1, name: 'Beta', amount: 30, state: 'ok' },
  { id: 2, name: 'Alfa', amount: 10, state: 'ok' },
  { id: 3, name: 'Gama', amount: 20, state: 'no' },
]

type Extra = Record<string, unknown>
const table = (extra: Extra = {}, slots: Record<string, unknown> = {}) =>
  mount(NebulaTable, { props: { columns, rows, rowKey: 'id', ariaLabel: 'Pedidos', ...extra }, slots: slots as never, attachTo: document.body })

const screen = (matches: boolean) => {
  const query = vi.fn((q: string) => ({ matches, media: q, addEventListener: () => {}, removeEventListener: () => {} }))
  vi.stubGlobal('matchMedia', query)
  return query
}

const names = (wrapper: ReturnType<typeof table>) => wrapper.findAll('tbody tr.row').map((row) => row.findAll('td:not(.control-cell)')[0].text())
const boxes = (wrapper: ReturnType<typeof table>) => wrapper.findAll('[role="checkbox"]')
const emittedLast = (wrapper: ReturnType<typeof table>, event: string) => wrapper.emitted(event)?.at(-1)?.[0]

afterEach(() => {
  vi.unstubAllGlobals()
  setLocale('es')
  document.body.innerHTML = ''
})

describe('utils/table', () => {
  const data = (values: unknown[]) => values.map((value, id) => ({ id, value }))
  const sorted = (values: unknown[], dir: 'asc' | 'desc') => sortRows(data(values), { key: 'value', dir }, 'es-MX').map((row) => row.value)

  it('sin orden devuelve las mismas filas', () => {
    const source = data([2, 1])
    expect(sortRows(source, null, 'es-MX')).toBe(source)
    expect(sortRows(source, undefined, 'es-MX')).toBe(source)
  })

  it('ordena números por valor sin mutar la entrada', () => {
    const source = data([100, 9, 20])
    expect(sortRows(source, { key: 'value', dir: 'asc' }, 'es-MX').map((row) => row.value)).toEqual([9, 20, 100])
    expect(source.map((row) => row.value)).toEqual([100, 9, 20])
    expect(sorted([9, 100, 20], 'desc')).toEqual([100, 20, 9])
  })

  it('deja vacíos al final en ambos sentidos', () => {
    expect(sorted([null, 2, undefined, 1, Number.NaN], 'asc').slice(0, 2)).toEqual([1, 2])
    expect(sorted([null, 1, undefined, 2], 'desc').slice(0, 2)).toEqual([2, 1])
  })

  it('ordena texto con el locale y las fechas por instante', () => {
    expect(sorted(['ñu', 'oso', 'nata'], 'asc')).toEqual(['nata', 'ñu', 'oso'])
    expect(sorted(['b', 'a', 'c'], 'desc')).toEqual(['c', 'b', 'a'])
    const early = new Date(2026, 0, 2)
    const late = new Date(2026, 1, 1)
    expect(sorted([late, early], 'asc')).toEqual([early, late])
  })

  it('conserva el orden de entrada en empates en ambos sentidos', () => {
    const source = [
      { id: 'a', value: 1 },
      { id: 'b', value: 1 },
    ]
    for (const dir of ['asc', 'desc'] as const) expect(sortRows(source, { key: 'value', dir }, 'es-MX').map((row) => row.id)).toEqual(['a', 'b'])
  })

  it('alterna el sentido solo en la misma columna', () => {
    expect(nextSort(null, 'a')).toEqual({ key: 'a', dir: 'asc' })
    expect(nextSort({ key: 'a', dir: 'asc' }, 'a')).toEqual({ key: 'a', dir: 'desc' })
    expect(nextSort({ key: 'a', dir: 'desc' }, 'a')).toEqual({ key: 'a', dir: 'asc' })
    expect(nextSort({ key: 'a', dir: 'asc' }, 'b')).toEqual({ key: 'b', dir: 'asc' })
  })

  it('da texto a una celda según su columna', () => {
    const numeric = { key: 'v', label: 'v', numeric: true }
    expect(cellText(numeric, 1234.5)).toBe('1,234.5')
    expect(cellText(numeric, 1234.5, undefined, 'test-de-table')).toBe('1.234,5')
    expect(cellText(numeric, Number.NaN)).toBe('')
    expect(cellText(numeric, 'n/d')).toBe('n/d')
    expect(cellText(numeric, null)).toBe('')
    expect(cellText(numeric, undefined)).toBe('')
    expect(cellText({ key: 'v', label: 'v' }, 2026)).toBe('2026')
    expect(cellText({ ...numeric, format: (value) => `$${value}` }, 5)).toBe('$5')
  })

  it('alterna identificadores y conserva los de otras páginas', () => {
    expect(toggle([1], 2)).toEqual([1, 2])
    expect(toggle([1, 2], 1)).toEqual([2])
    expect(toggleAll([9, 1], { enabled: [1, 2] }, true)).toEqual([9, 1, 2])
    expect(toggleAll([9, 1, 2], { enabled: [1, 2] }, false)).toEqual([9])
    expect(rowIds([{ id: 1 }, { id: 1 }, {}, { id: null }], 'id')).toEqual([1, '1#1', '#2', '#3'])
  })

  it('genera claves únicas aunque el identificador se repita', () => {
    expect(uniqueKeys([1, 1, 2])).toEqual([1, '1#1', 2])
  })
})

describe('NebulaTable en escritorio', () => {
  it('pinta una tabla semántica con nombre, encabezados y filas', () => {
    const wrapper = table()
    expect(wrapper.find('table').attributes('aria-label')).toBe('Pedidos')
    expect(wrapper.findAll('thead th[scope="col"]')).toHaveLength(3)
    expect(wrapper.findAll('tbody tr.row')).toHaveLength(3)
    expect(wrapper.find('tfoot').exists()).toBe(false)
    expect(wrapper.find('tbody tr.row').attributes('aria-selected')).toBeUndefined()
    expect(wrapper.findAll('[role="checkbox"]')).toHaveLength(0)
  })

  it('usa los slots de celda y de encabezado', () => {
    const wrapper = table(
      {},
      {
        'cell-name': ({ value, row }: { value: string; row: { id: number } }) => h('b', `${row.id}:${value}`),
        'header-state': () => h('i', 'filtro'),
      },
    )
    expect(wrapper.find('tbody b').text()).toBe('1:Beta')
    expect(wrapper.find('thead i').text()).toBe('filtro')
  })

  it('ordena por importe asc y desc, emite el orden y marca aria-sort', async () => {
    const wrapper = table()
    const button = () => wrapper.findAll('button.sort')[1]
    expect(wrapper.findAll('button.sort')).toHaveLength(2)
    await button().trigger('click')
    expect(names(wrapper)).toEqual(['Alfa', 'Gama', 'Beta'])
    expect(emittedLast(wrapper, 'update:sort')).toEqual({ key: 'amount', dir: 'asc' })
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('ascending')
    expect(wrapper.findAll('thead th')[0].attributes('aria-sort')).toBeUndefined()
    await button().trigger('click')
    expect(names(wrapper)).toEqual(['Beta', 'Gama', 'Alfa'])
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('descending')
    expect(button().classes()).toContain('active')
  })

  it('con manual-sort solo emite el orden', async () => {
    const wrapper = table({ manualSort: true })
    await wrapper.findAll('button.sort')[1].trigger('click')
    expect(names(wrapper)).toEqual(['Beta', 'Alfa', 'Gama'])
    expect(emittedLast(wrapper, 'update:sort')).toEqual({ key: 'amount', dir: 'asc' })
  })

  it('respeta el orden controlado por la aplicación', async () => {
    const wrapper = table({ sort: { key: 'name', dir: 'asc' }, 'onUpdate:sort': () => {} })
    expect(names(wrapper)).toEqual(['Alfa', 'Beta', 'Gama'])
    await wrapper.findAll('button.sort')[0].trigger('click')
    expect(names(wrapper)).toEqual(['Alfa', 'Beta', 'Gama'])
    await wrapper.setProps({ sort: { key: 'name', dir: 'desc' } })
    expect(names(wrapper)).toEqual(['Gama', 'Beta', 'Alfa'])
  })

  it('selecciona filas con cabecera tri-estado', async () => {
    const wrapper = table({ selectable: true })
    expect(boxes(wrapper)[0].attributes('aria-label')).toBe('Seleccionar todas')
    expect(boxes(wrapper)[1].attributes('aria-label')).toBe('Seleccionar Beta')
    await boxes(wrapper)[1].trigger('click')
    await boxes(wrapper)[2].trigger('click')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([1, 2])
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('mixed')
    expect(wrapper.findAll('tbody tr.row').map((row) => row.attributes('aria-selected'))).toEqual(['true', 'true', 'false'])
    expect(wrapper.findAll('tbody tr.selected')).toHaveLength(2)
    expect(wrapper.emitted('row-click')).toBeUndefined()
    await boxes(wrapper)[0].trigger('click')
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('true')
    await boxes(wrapper)[0].trigger('click')
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('false')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([])
  })

  it('la cabecera no pierde los identificadores de otras páginas', async () => {
    const wrapper = table({ selectable: true, selected: [99] })
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('false')
    await boxes(wrapper)[0].trigger('click')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([99, 1, 2, 3])
    await boxes(wrapper)[0].trigger('click')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([99])
  })

  it('sin filas deshabilita la casilla de cabecera', () => {
    const wrapper = table({ selectable: true, rows: [] })
    expect(boxes(wrapper)[0].attributes('disabled')).toBeDefined()
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('false')
  })

  it('emite row-click con clic y Enter, pero no desde los controles', async () => {
    const wrapper = table({ expandable: true }, { 'row-actions': () => h('button', { class: 'act' }, 'x'), 'cell-state': () => h('a', { href: '#' }, 'ver') })
    const row = wrapper.find('tbody tr.row')
    expect(row.attributes('tabindex')).toBe('0')
    await row.trigger('click')
    await row.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('row-click')).toEqual([[rows[0]], [rows[0]]])
    await wrapper.find('button.act').trigger('click')
    await wrapper.find('button.act').trigger('keydown', { key: 'Enter' })
    await wrapper.find('tbody a').trigger('click')
    await wrapper.find('tbody .expander').trigger('click')
    await wrapper.find('tbody [data-row-control]').trigger('click')
    expect(wrapper.emitted('row-click')).toHaveLength(2)
  })

  it('emite row-contextmenu con la fila y el evento', async () => {
    const wrapper = table()
    await wrapper.find('tbody tr.row').trigger('contextmenu')
    const [row, event] = wrapper.emitted('row-contextmenu')![0]
    expect(row).toEqual(rows[0])
    expect((event as Event).type).toBe('contextmenu')
  })

  it('añade la columna de acciones con encabezado para lector de pantalla', () => {
    const wrapper = table({}, { 'row-actions': ({ row }: { row: { id: number } }) => h('button', `a${row.id}`) })
    expect(wrapper.findAll('thead th').at(-1)!.text()).toBe('Acciones')
    expect(wrapper.findAll('tbody .actions button').map((item) => item.text())).toEqual(['a1', 'a2', 'a3'])
  })

  it('fija la cabecera dentro de una región desplazable con nombre', async () => {
    const wrapper = table({ stickyHeader: true })
    const scroll = wrapper.find('.scroll')
    expect(scroll.classes()).toContain('fixed')
    expect(scroll.attributes()).toMatchObject({ tabindex: '0', role: 'region', 'aria-label': 'Pedidos' })
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('24rem')
    await wrapper.setProps({ maxHeight: '10rem' })
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('10rem')
    await wrapper.setProps({ stickyHeader: false })
    expect(scroll.classes()).not.toContain('fixed')
    for (const name of ['tabindex', 'role', 'aria-label', 'style']) expect(scroll.attributes(name)).toBeUndefined()
  })

  it('desplaza la región cuando el foco queda bajo la cabecera fija', async () => {
    const wrapper = table({ stickyHeader: true })
    const scroll = wrapper.find('.scroll').element as HTMLElement
    const row = wrapper.find('tbody tr').element as HTMLElement
    scroll.scrollTop = 100
    const place = (element: Element, top: number, bottom: number) => vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect)
    place(wrapper.find('thead').element, 0, 50)
    place(row, 30, 60)
    await wrapper.find('tbody tr').trigger('focusin')
    expect(scroll.scrollTop).toBe(80)
    place(row, 70, 100)
    await wrapper.find('tbody tr').trigger('focusin')
    expect(scroll.scrollTop).toBe(80)
    place(wrapper.find('thead th').element, 0, 20)
    await wrapper.find('thead th').trigger('focusin')
    await wrapper.find('.scroll').trigger('focusin')
    expect(scroll.scrollTop).toBe(80)
  })

  it('pinta los totales que aporta la aplicación sin sumar', () => {
    const wrapper = table({ totals: { amount: 1234.5 }, selectable: true, expandable: true }, { 'row-actions': () => 'x' })
    const cells = wrapper.findAll('tfoot tr > *')
    expect(cells.map((cell) => cell.text())).toEqual(['', '', 'Total', '1,234.5', '', ''])
    expect(cells[2].attributes('scope')).toBe('row')
    expect(cells[3].classes()).toContain('n-num')
  })

  it('junta la etiqueta y el total de la primera columna y usa format sin fila', () => {
    const format = vi.fn((value: unknown) => `#${value}`)
    const wrapper = table({ columns: [{ key: 'amount', label: 'Importe', numeric: true, format }], totals: { amount: 0 } })
    expect(wrapper.find('tfoot th').text()).toBe('Total #0')
    expect(format).toHaveBeenCalledWith(0, undefined)
  })

  it('sin totales para columnas visibles no hay pie', () => {
    expect(
      table({ totals: { otra: 1 } })
        .find('tfoot')
        .exists(),
    ).toBe(false)
  })

  it('expande y colapsa una fila', async () => {
    const wrapper = table({ expandable: true }, { expanded: ({ row }: { row: { name: string } }) => h('p', `detalle ${row.name}`) })
    const button = () => wrapper.find('tbody .expander')
    expect(button().attributes('aria-label')).toBe('Expandir fila Beta')
    expect(button().attributes('aria-expanded')).toBe('false')
    expect(button().attributes('aria-controls')).toBeUndefined()
    await button().trigger('click')
    expect(button().attributes('aria-expanded')).toBe('true')
    expect(emittedLast(wrapper, 'update:expanded')).toEqual([1])
    const panel = wrapper.find('tr.detail')
    expect(panel.attributes('id')).toBe(button().attributes('aria-controls'))
    expect(panel.find('td').attributes('colspan')).toBe('4')
    expect(panel.text()).toBe('detalle Beta')
    await button().trigger('click')
    expect(wrapper.find('tr.detail').exists()).toBe(false)
    expect(emittedLast(wrapper, 'update:expanded')).toEqual([])
  })

  it('mantiene la fila expandida al reordenar', async () => {
    const wrapper = table({ expandable: true, expanded: [1] }, { expanded: ({ row }: { row: { name: string } }) => row.name })
    await wrapper.findAll('button.sort')[0].trigger('click')
    expect(wrapper.find('tr.detail').text()).toBe('Beta')
  })

  it('cargando muestra esqueletos y ni filas ni totales', () => {
    const wrapper = table({ loading: true, selectable: true, totals: { amount: 1 } })
    expect(wrapper.find('table').attributes('aria-busy')).toBe('true')
    expect(wrapper.findAll('tbody tr.skeleton')).toHaveLength(3)
    expect(wrapper.findAll('tbody tr.skeleton')[0].findAll('td')).toHaveLength(4)
    expect(wrapper.findAll('tbody tr.row')).toHaveLength(0)
    expect(wrapper.find('tfoot').exists()).toBe(false)
    expect(boxes(wrapper)[0].attributes('disabled')).toBeDefined()
    expect(wrapper.text()).not.toContain('Sin resultados')
  })

  it('sin filas muestra el vacío por defecto o el slot', () => {
    const wrapper = table({ rows: [] })
    expect(wrapper.find('tbody .empty').text()).toBe('Sin resultados')
    expect(wrapper.find('tbody .empty svg').exists()).toBe(true)
    expect(wrapper.find('table').attributes('aria-busy')).toBeUndefined()
    expect(
      table({ rows: [] }, { empty: () => 'Nada aún' })
        .find('tbody .empty')
        .text(),
    ).toBe('Nada aún')
  })

  it('formatea cifras con la región y alinea las columnas', () => {
    const wrapper = table({ rows: [{ id: 1, name: 'A', amount: 1234.5, state: 'x' }], region: 'test-de-table' })
    const cells = wrapper.findAll('tbody td')
    expect(cells[1].text()).toBe('1.234,5')
    expect(cells[1].classes()).toEqual(['n-num'])
    expect(cells[0].classes()).toEqual(['a-start'])
    expect(cells[2].classes()).toEqual(['a-center'])
    expect(wrapper.findAll('thead th')[1].classes()).toContain('n-num')
  })

  it('tolera identificadores repetidos y columnas sin clave', () => {
    const warn = vi.spyOn(console, 'warn')
    const wrapper = table({
      columns: [{ label: 'Sin clave' } as TableColumn],
      rows: [
        { id: 1, name: 'A' },
        { id: 1, name: 'B' },
      ],
    })
    expect(wrapper.findAll('tbody tr.row')).toHaveLength(2)
    expect(wrapper.find('tbody td').text()).toBe('')
    expect(warn.mock.calls).toEqual([[expect.stringContaining('«id»')]])
  })

  it('sin columnas nombra la fila por su identificador', () => {
    const wrapper = table({ columns: [], selectable: true })
    expect(boxes(wrapper)[1].attributes('aria-label')).toBe('Seleccionar 1')
  })

  it('toma sus textos del diccionario inglés', async () => {
    const wrapper = table({ selectable: true, expandable: true, totals: { amount: 1 } }, { 'row-actions': () => 'x' })
    setLocale('en')
    await nextTick()
    expect(boxes(wrapper)[0].attributes('aria-label')).toBe('Select all')
    expect(boxes(wrapper)[1].attributes('aria-label')).toBe('Select Beta')
    expect(wrapper.find('tbody .expander').attributes('aria-label')).toBe('Expand row Beta')
    expect(wrapper.findAll('thead .sr-only').map((item) => item.text())).toEqual(['Details', 'Actions'])
    expect(wrapper.find('tfoot th').text()).toBe('Total')
    await wrapper.setProps({ rows: [] })
    expect(wrapper.find('tbody .empty').text()).toBe('No results')
  })
})

describe('NebulaTable en móvil', () => {
  const sorter = (wrapper: ReturnType<typeof table>) => wrapper.findComponent({ name: 'NebulaSelect' })

  it('consulta el punto de corte de 720 px y con escritorio pinta tabla', () => {
    const query = screen(false)
    expect(table().find('table').exists()).toBe(true)
    expect(query).toHaveBeenCalledWith('(max-width: 720px)')
  })

  it('pinta una lista de tarjetas con la etiqueta de cada columna', () => {
    screen(true)
    const wrapper = table({ rows: rows.slice(0, 2) })
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('ul').attributes('aria-label')).toBe('Pedidos')
    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(
      wrapper
        .findAll('li')[0]
        .findAll('dt')
        .map((item) => item.text()),
    ).toEqual(['Nombre', 'Importe', 'Estado'])
    expect(wrapper.findAll('li')[0].findAll('dd')[1].classes()).toContain('n-num')
    expect(wrapper.find('.card-head').exists()).toBe(false)
  })

  it('sin compact-sort deja el orden a la aplicación', () => {
    screen(true)
    const wrapper = table({ compactSort: false, selectable: true })
    expect(sorter(wrapper).exists()).toBe(false)
    expect(wrapper.find('.tools').exists()).toBe(true)
    expect(table({ compactSort: false }).find('.tools').exists()).toBe(false)
  })

  it('ordena con el desplegable y el botón de sentido', async () => {
    screen(true)
    const wrapper = table()
    const cards = () => wrapper.findAll('li').map((item) => item.find('dd').text())
    const direction = () => wrapper.find('button.direction')
    expect(sorter(wrapper).props('label')).toBe('Ordenar por')
    expect(sorter(wrapper).props('options')).toEqual([
      { value: 'name', label: 'Nombre' },
      { value: 'amount', label: 'Importe' },
    ])
    expect(direction().attributes('disabled')).toBeDefined()
    sorter(wrapper).vm.$emit('update:modelValue', 'name')
    await nextTick()
    expect(cards()).toEqual(['Alfa', 'Beta', 'Gama'])
    expect(direction().attributes('aria-label')).toBe('Orden ascendente')
    await direction().trigger('click')
    expect(cards()).toEqual(['Gama', 'Beta', 'Alfa'])
    expect(direction().attributes('aria-label')).toBe('Orden descendente')
    sorter(wrapper).vm.$emit('update:modelValue', 'amount')
    await nextTick()
    expect(cards()).toEqual(['Beta', 'Gama', 'Alfa'])
  })

  it('sin selección, orden ni filtros no pinta barra de controles', () => {
    screen(true)
    expect(
      table({ columns: [{ key: 'name', label: 'Nombre' }] })
        .find('.tools')
        .exists(),
    ).toBe(false)
  })

  it('selecciona, expande y actúa sin emitir row-click', async () => {
    screen(true)
    const wrapper = table(
      { selectable: true, expandable: true },
      { 'row-actions': () => h('button', { class: 'act' }, 'x'), expanded: () => 'detalle', 'header-state': () => h('i', 'filtro') },
    )
    expect(wrapper.find('.tools i').text()).toBe('filtro')
    expect(wrapper.find('.tools').text()).toContain('Seleccionar todas')
    await boxes(wrapper)[1].trigger('click')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([1])
    expect(wrapper.find('li').classes()).toContain('selected')
    expect(boxes(wrapper)[0].attributes('aria-checked')).toBe('mixed')
    await boxes(wrapper)[0].trigger('click')
    expect(emittedLast(wrapper, 'update:selected')).toEqual([1, 2, 3])
    await wrapper.find('li .expander').trigger('click')
    expect(wrapper.find('.detail').attributes('id')).toBe(wrapper.find('li .expander').attributes('aria-controls'))
    expect(wrapper.find('.detail').text()).toBe('detalle')
    await wrapper.find('button.act').trigger('click')
    expect(wrapper.emitted('row-click')).toBeUndefined()
  })

  it('emite los eventos de fila desde la tarjeta', async () => {
    screen(true)
    const wrapper = table()
    const card = wrapper.find('li')
    await card.trigger('click')
    await card.trigger('keydown', { key: 'Enter' })
    await card.trigger('contextmenu')
    expect(wrapper.emitted('row-click')).toHaveLength(2)
    expect(wrapper.emitted('row-contextmenu')).toHaveLength(1)
  })

  it('pinta totales, cargando y vacío', async () => {
    screen(true)
    const wrapper = table({ totals: { amount: 60 }, selectable: true })
    expect(wrapper.find('.totals').text()).toBe('TotalImporte60')
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('ul').attributes('aria-busy')).toBe('true')
    expect(wrapper.findAll('li')).toHaveLength(3)
    expect(wrapper.find('li').attributes('tabindex')).toBeUndefined()
    expect(wrapper.find('.totals').exists()).toBe(false)
    await wrapper.setProps({ loading: false, rows: [], totals: undefined })
    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.find('.empty').text()).toBe('Sin resultados')
    expect(boxes(wrapper)[0].attributes('disabled')).toBeDefined()
  })
})

describe('NebulaTable: regresiones', () => {
  const data = (values: unknown[]) => values.map((value, id) => ({ id, value }))
  const sorted = (values: unknown[], dir: 'asc' | 'desc') => sortRows(data(values), { key: 'value', dir }, 'es-MX').map((row) => row.value)

  it('manda las cadenas vacias al final en ambos sentidos', () => {
    expect(sorted(['b', '', 'a', '   '], 'asc')).toEqual(['a', 'b', '', '   '])
    expect(sorted(['', 'a', null, 'b'], 'desc')).toEqual(['b', 'a', '', null])
  })

  it('compara por valor numeros y cadenas numericas, antes que el texto', () => {
    expect(sorted([10, '9', 'x', 2, '100'], 'asc')).toEqual([2, '9', 10, '100', 'x'])
    expect(sorted([10, '9', 'x', 2, '100'], 'desc')).toEqual(['x', '100', 10, '9', 2])
  })

  it('en movil tocar el detalle expandido no emite row-click', async () => {
    screen(true)
    const wrapper = table({ expandable: true, expanded: [1] }, { expanded: () => h('p', 'Detalle') })
    await wrapper.find('.detail p').trigger('click')
    expect(wrapper.emitted('row-click')).toBeUndefined()
  })

  it.each([
    ['rowKey inexistente', 'nope', rows],
    ['ids duplicados', 'id', rows.map((row) => ({ ...row, id: 1 }))],
  ])('con %s cada fila se marca y expande sola, sin emitir nulos, y avisa', async (_, rowKey, source) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = table({ rows: source, rowKey, selectable: true, expandable: true }, { expanded: () => 'Detalle' })
    await boxes(wrapper)[2].trigger('click')
    expect(boxes(wrapper).map((box) => box.attributes('aria-checked'))).toEqual(['mixed', 'false', 'true', 'false'])
    await wrapper.findAll('button.expander')[1].trigger('click')
    expect(wrapper.findAll('tr.detail')).toHaveLength(1)
    const ids = [...(emittedLast(wrapper, 'update:selected') as unknown[]), ...(emittedLast(wrapper, 'update:expanded') as unknown[])]
    expect(ids.every((id) => typeof id === 'string' || typeof id === 'number')).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain(`«${rowKey}»`)
    warn.mockRestore()
  })

  it('con ids validos no avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    table()
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('reserva el alto de la cabecera fija para las filas enfocadas', async () => {
    let resized = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    const wrapper = table({ stickyHeader: true })
    await nextTick()
    Object.defineProperty(wrapper.find('thead').element, 'offsetHeight', { value: 57 })
    resized()
    await nextTick()
    expect(wrapper.find('.scroll').attributes('style')).toContain('--n-head-h: 57px')
  })
})

describe('NebulaTable: detalle expandido en móvil', () => {
  const open = (detail: () => unknown) => {
    screen(true)
    return table({ rows: rows.slice(0, 1), expandable: true, expanded: [1] }, { expanded: detail })
  }

  it('el clic derecho sobre el detalle no emite row-contextmenu, y sobre la tarjeta sí', async () => {
    const wrapper = open(() => h('p', 'Detalle'))
    await wrapper.find('.detail p').trigger('contextmenu')
    expect(wrapper.emitted('row-contextmenu')).toBeUndefined()
    await wrapper.find('li dt').trigger('contextmenu')
    expect(wrapper.emitted('row-contextmenu')).toHaveLength(1)
  })

  it('una tabla anidada en el detalle conserva sus propios eventos de fila', async () => {
    const wrapper = open(() => h(NebulaTable, { columns, rows: rows.slice(1, 2), rowKey: 'id', ariaLabel: 'Partidas' }))
    const nested = wrapper.findAllComponents(NebulaTable).find((item) => item.props('ariaLabel') === 'Partidas')!
    await nested.find('li dt').trigger('click')
    await nested.find('li dt').trigger('contextmenu')
    expect([nested.emitted('row-click')?.length, nested.emitted('row-contextmenu')?.length]).toEqual([1, 1])
    expect([wrapper.emitted('row-click'), wrapper.emitted('row-contextmenu')]).toEqual([undefined, undefined])
  })
})
