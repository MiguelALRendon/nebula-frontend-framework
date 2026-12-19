import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { NebulaPivotTable, registerRegion } from '../src'
import { NebulaPivotTable as Entry } from '../src/entries/nebula-pivot-table'
import { setLocale } from '../src/utils/i18n'

registerRegion({ id: 'test-de-pivot', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const sales = [
  { year: 2026, month: 'Ene', region: 'Norte', amount: 10 },
  { year: 2026, month: 'Ene', region: 'Sur', amount: 20 },
  { year: 2026, month: 'Feb', region: 'Norte', amount: 30 },
  { year: 2026, month: 'Feb', region: 'Norte', amount: 40 },
  { year: 2027, month: 'Ene', region: 'Sur', amount: 50 },
]

type Extra = Record<string, unknown>
const pivot = (extra: Extra = {}) =>
  mount(NebulaPivotTable, {
    props: { rows: sales, rowFields: ['region'], colFields: ['month'], valueField: 'amount', ...extra },
    attachTo: document.body,
  })
const head = (view: ReturnType<typeof pivot>) => view.findAll('thead th').map((cell) => cell.text())
const body = (view: ReturnType<typeof pivot>) => view.findAll('tbody tr').map((row) => row.findAll('td').map((cell) => cell.text()))
const foot = (view: ReturnType<typeof pivot>) => view.findAll('tfoot th, tfoot td').map((cell) => cell.text())

afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

describe('NebulaPivotTable', () => {
  it('se exporta desde la raíz y desde su entrada', () => {
    expect(Entry).toBe(NebulaPivotTable)
  })

  it('compone NebulaTable con cabeceras, celdas, total por fila y total por columna', () => {
    const view = pivot()
    expect(view.find('.n-table').exists()).toBe(true)
    expect(head(view)).toEqual(['region', 'Ene', 'Feb', 'Total'])
    expect(body(view)).toEqual([
      ['Norte', '10', '70', '80'],
      ['Sur', '70', '', '70'],
    ])
    expect(foot(view)).toEqual(['Total', '80', '70', '150'])
  })

  it('usa fieldLabels y el nombre accesible por defecto', () => {
    const view = pivot({ fieldLabels: { region: 'Región' } })
    expect(head(view)[0]).toBe('Región')
    expect(view.get('table').attributes('aria-label')).toBe('Tabla dinámica')
    expect(pivot({ ariaLabel: 'Ventas' }).get('table').attributes('aria-label')).toBe('Ventas')
  })

  it('cambiar la agregación recalcula la tabla', async () => {
    const view = pivot()
    await view.setProps({ aggregate: 'avg' })
    expect(body(view)[0].slice(1)).toEqual(['10', '35', '26.667'])
    expect(foot(view).slice(-1)).toEqual(['30'])
    await view.setProps({ aggregate: 'count' })
    expect(body(view)[0].slice(1)).toEqual(['1', '2', '3'])
    await view.setProps({ aggregate: 'min' })
    expect(body(view)[0].slice(1)).toEqual(['10', '30', '10'])
    await view.setProps({ aggregate: 'max' })
    expect(body(view)[0].slice(1)).toEqual(['10', '40', '40'])
  })

  it('cambiar los campos de columna aplana una sola cabecera', async () => {
    const view = pivot({ colFields: ['year', 'month'] })
    expect(head(view)).toEqual(['region', '2026 / Ene', '2026 / Feb', '2027 / Ene', 'Total'])
  })

  it('formatea importes con la región y sin dinero en el conteo', async () => {
    const view = pivot({ valueFormat: 'money', region: 'test-de-pivot' })
    expect(body(view)[0][1].replace(/\s/g, ' ')).toBe('10,00 €')
    await view.setProps({ aggregate: 'count' })
    expect(body(view)[0][1]).toBe('1')
  })

  it('formatea cantidades con la región', () => {
    const view = pivot({ rows: [{ region: 'A', month: 'x', amount: 1234567.5 }], region: 'test-de-pivot' })
    expect(body(view)[0][1]).toBe('1.234.567,5')
  })

  it('no ordena: no hay botones de orden', () => {
    expect(pivot().findAll('.sort')).toHaveLength(0)
  })

  it('las cifras van con la clase numérica y el negativo conserva su signo', () => {
    const view = pivot({ rows: [{ region: 'A', month: 'x', amount: -5 }] })
    const cells = view.findAll('tbody td')
    expect(cells[1].classes()).toContain('n-num')
    expect(cells[1].text()).toBe('-5')
  })

  it('sin filas muestra el vacío de la tabla y no pinta totales', () => {
    const view = pivot({ rows: [] })
    expect(view.find('.empty').text()).toBe('Sin resultados')
    expect(view.find('tfoot').exists()).toBe(false)
  })

  it('con datos hostiles (NaN, texto, nulos) no produce NaN ni Infinity', () => {
    const view = pivot({
      aggregate: 'max',
      rows: [
        { region: 'A', month: 'x', amount: NaN },
        { region: null, month: undefined, amount: 'abc' },
        { region: '<b>x</b>', month: 'y', amount: Infinity },
      ],
    })
    expect(view.text()).not.toMatch(/NaN|Infinity/)
    expect(view.find('b').exists()).toBe(false)
  })

  it('un nombre de campo igual a una clave sintética no choca', () => {
    const view = pivot({ rows: [{ id: 'x', total: 'T', r0: 'q', c0: 'w', amount: 5 }], rowFields: ['id', 'total'], colFields: ['r0'] })
    expect(body(view)[0]).toEqual(['x', 'T', '5', '5'])
  })

  it('con demasiadas columnas limita y emite error', () => {
    const rows = Array.from({ length: 250 }, (_, index) => ({ region: 'A', month: `m${index}`, amount: 1 }))
    const view = pivot({ rows })
    expect(view.emitted('error')).toEqual([['too-many-columns']])
    expect(head(view)).toHaveLength(1 + 200 + 1)
    expect(foot(view).slice(-1)).toEqual(['250'])
  })

  it('sin campos de columna solo hay total por fila', () => {
    const view = pivot({ colFields: [] })
    expect(head(view)).toEqual(['region', 'Total'])
    expect(body(view)).toEqual([
      ['Norte', '80'],
      ['Sur', '70'],
    ])
  })

  it('un valor vacío de fila o de columna se nombra para no dejar cabeceras ni celdas vacías', () => {
    const view = pivot({
      rows: [
        { region: '', month: null, amount: 3 },
        { region: 'Norte', month: 'Ene', amount: 4 },
      ],
    })
    expect(head(view).slice(0, 3)).toEqual(['region', '(sin valor)', 'Ene'])
    expect(view.findAll('tbody tr')[0].find('td').text()).toBe('(sin valor)')
    expect(view.findAll('thead th').every((cell) => cell.text() !== '')).toBe(true)
  })

  it('cambia de idioma', () => {
    setLocale('en')
    expect(head(pivot())[3]).toBe('Total')
    expect(head(pivot({ rows: [{ region: 'A', month: '', amount: 1 }] }))[1]).toBe('(blank)')
    expect(pivot().get('table').attributes('aria-label')).toBe('Pivot table')
  })
})

describe('NebulaPivotTable celdas sin números y desbordes', () => {
  it('ignora filas null y undefined', () => {
    const view = pivot({ rows: [null, ...sales, undefined] })
    expect(foot(view)).toEqual(['Total', '80', '70', '150'])
  })

  it.each(['avg', 'min', 'max'])('con %s una celda sin números queda vacía, también en totales', (aggregate) => {
    const view = pivot({ aggregate, rows: [{ month: 'Ene', region: 'Norte', amount: 'x' }] })
    expect(body(view)).toEqual([['Norte', '', '']])
    expect(foot(view)).toEqual(['Total', '', ''])
  })

  it('una suma desbordada muestra — y emite el error overflow', () => {
    const view = pivot({
      rows: [
        { month: 'Ene', region: 'Norte', amount: 1e308 },
        { month: 'Ene', region: 'Norte', amount: 1e308 },
      ],
    })
    expect(body(view)).toEqual([['Norte', '—', '—']])
    expect(view.emitted('error')).toEqual([['overflow']])
  })

  it('un total enorme pero finito no desborda en dígitos', () => {
    const view = pivot({ rows: [{ month: 'Ene', region: 'Norte', amount: 1e300 }] })
    expect(body(view)[0][1].length).toBeLessThan(20)
  })
})
