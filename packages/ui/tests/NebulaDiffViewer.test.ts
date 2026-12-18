import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaDiffViewer, { type DiffField } from '../src/components/NebulaDiffViewer.vue'
import NebulaTag from '../src/components/NebulaTag.vue'
import { NebulaDiffViewer as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'
import { registerRegion, setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

registerRegion({ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const diff = (fields: unknown, props: Record<string, unknown> = {}) => mount(NebulaDiffViewer, { props: { fields: fields as DiffField[], ...props } })
const changes = (fields: unknown, props: Record<string, unknown> = {}) =>
  diff(fields, props)
    .findAll('tbody tr')
    .map((row) => row.attributes('data-change'))

describe('NebulaDiffViewer', () => {
  it('sin campos o con algo que no es lista muestra el texto vacío', () => {
    for (const value of [[], null, 'x']) {
      const view = diff(value)
      expect(view.find('table').exists()).toBe(false)
      expect(view.find('.empty').text()).toBe('Sin campos que comparar')
    }
  })

  it('compara campo por campo: iguales, agregado, quitado y modificado', () => {
    expect(
      changes([
        { key: 'a', label: 'A', before: 'x', after: 'x' },
        { key: 'b', label: 'B', after: 'x' },
        { key: 'c', label: 'C', before: 'x' },
        { key: 'd', label: 'D', before: 'x', after: 'y' },
      ]),
    ).toEqual(['unchanged', 'added', 'removed', 'modified'])
  })

  it('vacío es undefined, null o cadena vacía', () => {
    expect(
      changes([
        { key: 'a', label: 'A', before: null, after: '' },
        { key: 'b', label: 'B', before: '', after: 'x' },
        { key: 'c', label: 'C', before: 'x', after: null },
        { key: 'd', label: 'D', before: 0, after: undefined },
      ]),
    ).toEqual(['unchanged', 'added', 'removed', 'removed'])
  })

  it('fechas por tiempo, NaN contra NaN igual, NaN contra 0 modificado', () => {
    expect(
      changes([
        { key: 'a', label: 'A', before: new Date('2026-12-04T10:00:00'), after: new Date('2026-12-04T10:00:00') },
        { key: 'b', label: 'B', before: new Date('2026-12-04T10:00:00'), after: new Date('2026-12-05T10:00:00') },
        { key: 'c', label: 'C', before: Number.NaN, after: Number.NaN },
        { key: 'd', label: 'D', before: Number.NaN, after: 0 },
        { key: 'e', label: 'E', before: new Date('2026-12-04'), after: '2026-12-04' },
      ]),
    ).toEqual(['unchanged', 'modified', 'unchanged', 'modified', 'modified'])
  })

  it('objetos y arreglos se comparan por contenido y se muestran como JSON', () => {
    const view = diff([
      { key: 'a', label: 'A', before: { x: 1 }, after: { x: 1 } },
      { key: 'b', label: 'B', before: [1, 2], after: [2, 1] },
    ])
    expect(view.findAll('tbody tr').map((row) => row.attributes('data-change'))).toEqual(['unchanged', 'modified'])
    expect(view.find('tbody tr').findAll('td')[0].text()).toContain('{"x":1}')
  })

  it('un objeto circular no rompe y se compara por referencia', () => {
    const loop: Record<string, unknown> = {}
    loop.self = loop
    const other: Record<string, unknown> = {}
    other.self = other
    expect(changes([{ key: 'a', label: 'A', before: loop, after: other }])).toEqual(['unchanged'])
  })

  it('onlyChanges oculta las filas sin cambios y sin filas muestra el texto vacío', () => {
    const fields = Array.from({ length: 5 }, (_, index) => ({ key: `k${index}`, label: `L${index}`, before: 'a', after: index < 2 ? 'b' : 'a' }))
    expect(diff(fields, { onlyChanges: true }).findAll('tbody tr')).toHaveLength(2)
    expect(diff(fields).findAll('tbody tr')).toHaveLength(5)
    const none = diff([{ key: 'a', label: 'A', before: 1, after: 1 }], { onlyChanges: true })
    expect(none.find('table').exists()).toBe(false)
    expect(none.find('.empty').exists()).toBe(true)
  })

  it('cada cambio lleva icono y texto además del color', () => {
    const view = diff([
      { key: 'b', label: 'B', after: 'x' },
      { key: 'c', label: 'C', before: 'x' },
      { key: 'd', label: 'D', before: 'x', after: 'y' },
      { key: 'a', label: 'A', before: 'x', after: 'x' },
    ])
    const tags = view.findAllComponents(NebulaTag)
    expect(tags.map((tag) => tag.text())).toEqual(['Agregado', 'Quitado', 'Modificado'])
    expect(tags.map((tag) => tag.props('tone'))).toEqual(['success', 'error', 'warning'])
    expect(tags.map((tag) => tag.props('icon'))).toEqual(['plus', 'minus', 'edit'])
    expect(view.findAll('tbody tr')[3].find('.none').text()).toBe('Sin cambios')
  })

  it('antes y después usan del y ins solo cuando cambian y el valor vacío usa el texto del diccionario', () => {
    const view = diff([
      { key: 'd', label: 'D', before: 'x', after: 'y' },
      { key: 'b', label: 'B', after: 'x' },
    ])
    const [modified, added] = view.findAll('tbody tr')
    expect(modified.find('del').text()).toBe('x')
    expect(modified.find('ins').text()).toBe('y')
    expect(added.find('del').exists()).toBe(false)
    expect(added.findAll('td')[0].find('.blank').text()).toBe('Vacío')
  })

  it('la tabla lleva encabezados de columna y de fila', () => {
    const view = diff([{ key: 'a', label: 'Nombre', before: 'x', after: 'y' }])
    expect(view.findAll('thead th').map((cell) => cell.attributes('scope'))).toEqual(['col', 'col', 'col', 'col'])
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Campo', 'Antes', 'Después', 'Cambio'])
    expect(view.find('tbody th').attributes('scope')).toBe('row')
    expect(view.find('tbody th').text()).toBe('Nombre')
    expect(view.find('table').attributes('aria-label')).toBe('Comparación de valores')
  })

  it('los números usan formato regional y cifras tabulares; el resto de tipos se muestra tal cual', () => {
    const view = diff([
      { key: 'a', label: 'A', kind: 'number', before: 1234.5, after: 2345.5 },
      { key: 'b', label: 'B', kind: 'number', before: 'n/d', after: Number.POSITIVE_INFINITY },
    ])
    const [numbers, raw] = view.findAll('tbody tr')
    expect(numbers.find('del').text()).toBe('1,234.5')
    expect(numbers.find('del').classes()).toContain('n-num')
    expect(raw.find('del').text()).toBe('n/d')
    expect(raw.find('del').classes()).not.toContain('n-num')
    expect(raw.find('ins').text()).toBe('Infinity')
    setRegion('test-de')
    expect(
      diff([{ key: 'a', label: 'A', kind: 'number', before: 1234.5, after: 1 }])
        .find('del')
        .text(),
    ).toBe('1.234,5')
  })

  it('las fechas cambian con la región y una fecha inválida se muestra tal cual', () => {
    const fields = [{ key: 'a', label: 'A', kind: 'date', before: '2026-12-04', after: 'ayer' }]
    expect(diff(fields).find('del').text()).toContain('04/12/2026')
    expect(diff(fields, { region: 'us' }).find('del').text()).toContain('12/04/2026')
    expect(diff(fields).find('ins').text()).toBe('ayer')
    expect(
      diff([{ key: 'a', label: 'A', before: new Date('x'), after: 'y' }])
        .find('del')
        .text(),
    ).toBe('Invalid Date')
  })

  it('sin etiqueta usa la clave y descarta lo que no es objeto', () => {
    const view = diff([null, { key: 'clave', before: 'a', after: 'b' }, 'x'])
    expect(view.findAll('tbody tr')).toHaveLength(1)
    expect(view.find('tbody th').text()).toBe('clave')
    expect(
      diff([{ before: 'a', after: 'b', label: '  ' }])
        .find('tbody th')
        .text(),
    ).toBe('')
  })

  it('un valor de texto con marcas se ve literal', () => {
    const view = diff([{ key: 'a', label: 'A', before: '<img src=x onerror=alert(1)>', after: '<b>x</b>' }])
    expect(view.find('img').exists()).toBe(false)
    expect(view.find('del').text()).toBe('<img src=x onerror=alert(1)>')
  })

  it('los textos salen del diccionario en inglés', () => {
    setLocale('en')
    const view = diff([{ key: 'a', label: 'A', before: 'x', after: 'y' }])
    expect(view.findAll('thead th').map((cell) => cell.text())).toEqual(['Field', 'Before', 'After', 'Change'])
    expect(view.findComponent(NebulaTag).text()).toBe('Modified')
  })

  it('no usa v-html y se exporta desde la librería', () => {
    const source = readFileSync(resolve(__dirname, '../src/components/NebulaDiffViewer.vue'), 'utf8')
    expect(source).not.toMatch(/v-html|innerHTML/)
    expect(Exported).toBe(NebulaDiffViewer)
  })
})
