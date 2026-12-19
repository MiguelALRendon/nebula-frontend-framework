import { describe, expect, it } from 'vitest'
import {
  cellNumber,
  columnTotal,
  finiteNumber,
  rowLimit,
  isBlank,
  isComputed,
  isEditable,
  nextFocus,
  replaceCell,
  rowsValid,
  selectText,
  validateCell,
  withoutRow,
  type LineColumn,
} from '../src/utils/lineGrid'

const qty: LineColumn = { key: 'qty', label: 'Cantidad', type: 'number', required: true }
const kind: LineColumn = { key: 'kind', label: 'Tipo', type: 'select', options: [{ value: 'a', label: 'Alfa' }] }
const sub: LineColumn = { key: 'sub', label: 'Subtotal', compute: (row) => Number(row.qty) * Number(row.price), total: true }

describe('lineGrid', () => {
  it('distingue columnas calculadas y editables', () => {
    expect(isComputed(sub)).toBe(true)
    expect(isComputed(qty)).toBe(false)
    expect(isEditable(sub)).toBe(false)
    expect(isEditable(qty)).toBe(true)
    expect(isEditable({ ...qty, editable: false })).toBe(false)
  })

  it('finiteNumber solo acepta números finitos', () => {
    expect(finiteNumber(3)).toBe(3)
    expect(finiteNumber(0)).toBe(0)
    for (const value of [NaN, Infinity, '3', null, undefined]) expect(finiteNumber(value)).toBeUndefined()
  })

  it('cellNumber usa compute o el valor y descarta lo no finito o lo que lanza', () => {
    expect(cellNumber(sub, { qty: 2, price: 5 })).toBe(10)
    expect(cellNumber(sub, { qty: 'x', price: 5 })).toBeUndefined()
    expect(cellNumber({ ...sub, compute: () => Infinity }, {})).toBeUndefined()
    expect(
      cellNumber(
        {
          ...sub,
          compute: () => {
            throw new Error('x')
          },
        },
        {},
      ),
    ).toBeUndefined()
    expect(cellNumber(qty, { qty: 4 })).toBe(4)
    expect(cellNumber(qty, { qty: '4' })).toBeUndefined()
  })

  it('isBlank reconoce vacíos, espacios y números no finitos', () => {
    for (const value of [null, undefined, '', '   ', NaN, Infinity]) expect(isBlank(value)).toBe(true)
    for (const value of [0, 'a', ' a ', false, {}]) expect(isBlank(value)).toBe(false)
  })

  it('valida obligatorio, negativo y opción', () => {
    expect(validateCell(qty, {})).toBe('required')
    expect(validateCell(qty, { qty: NaN })).toBe('required')
    expect(validateCell(qty, { qty: -1 })).toBe('negative')
    expect(validateCell(qty, { qty: 0 })).toBeNull()
    expect(validateCell(qty, { qty: 3 })).toBeNull()
    expect(validateCell({ ...qty, required: false }, {})).toBeNull()
    expect(validateCell({ ...qty, required: false }, { qty: -3 })).toBe('negative')
    expect(validateCell({ ...qty, required: false }, { qty: Infinity })).toBeNull()
    expect(validateCell(kind, { kind: 'z' })).toBe('option')
    expect(validateCell(kind, { kind: 'a' })).toBeNull()
    expect(validateCell({ key: 'k', label: 'K', type: 'select' }, { k: 'a' })).toBe('option')
    expect(validateCell({ key: 't', label: 'T', required: true }, { t: '  ' })).toBe('required')
    expect(validateCell({ key: 't', label: 'T' }, { t: 'x' })).toBeNull()
    expect(validateCell(sub, {})).toBeNull()
    expect(validateCell({ ...qty, editable: false }, {})).toBeNull()
  })

  it('suma el total por columna ignorando lo no numérico', () => {
    const rows = [{ qty: 2, price: 5 }, { qty: NaN, price: 1 }, { qty: 1, price: 1 }, {}]
    expect(columnTotal(sub, rows)).toBe(11)
    expect(columnTotal(sub, [])).toBe(0)
    expect(columnTotal({ key: 'qty', label: 'Q', type: 'number', total: true }, rows)).toBe(3)
  })

  it('selectText devuelve la etiqueta o vacío', () => {
    expect(selectText(kind, 'a')).toBe('Alfa')
    expect(selectText(kind, 'z')).toBe('')
    expect(selectText(kind, 3)).toBe('')
    expect(selectText({ key: 'k', label: 'K' }, 'a')).toBe('')
  })

  it('replaceCell y withoutRow no mutan', () => {
    const rows = [{ a: 1 }, { a: 2 }]
    const next = replaceCell(rows, 1, 'a', 9)
    expect(next).toEqual([{ a: 1 }, { a: 9 }])
    expect(rows[1].a).toBe(2)
    expect(next[0]).toBe(rows[0])
    expect(replaceCell(rows, 5, 'a', 9)).toEqual(rows)
    expect(withoutRow(rows, 0)).toEqual([{ a: 2 }])
    expect(withoutRow(rows, 7)).toEqual(rows)
    expect(rows).toHaveLength(2)
  })

  it('nextFocus elige siguiente, anterior o el botón de agregar', () => {
    expect(nextFocus(3, 0)).toBe(0)
    expect(nextFocus(3, 1)).toBe(1)
    expect(nextFocus(3, 2)).toBe(1)
    expect(nextFocus(1, 0)).toBe(-1)
    expect(nextFocus(0, 0)).toBe(-1)
  })

  it('rowsValid es falso con cualquier celda inválida', () => {
    const cols: LineColumn[] = [{ key: 'a', label: 'A', required: true }]
    expect(rowsValid(cols, [{ a: 'x' }, { a: 'y' }])).toBe(true)
    expect(rowsValid(cols, [{ a: 'x' }, { a: '' }])).toBe(false)
    expect(rowsValid(cols, [])).toBe(true)
  })
})

describe('rowLimit', () => {
  it('usa 500 por defecto y cuando el valor no es válido', () => {
    expect(rowLimit(undefined)).toBe(500)
    expect(rowLimit(0)).toBe(500)
    expect(rowLimit(NaN)).toBe(500)
    expect(rowLimit(-3)).toBe(500)
  })
  it('respeta un tope entero positivo', () => {
    expect(rowLimit(10)).toBe(10)
    expect(rowLimit(7.9)).toBe(7)
  })
})
