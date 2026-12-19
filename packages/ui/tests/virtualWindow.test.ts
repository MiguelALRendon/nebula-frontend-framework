import { describe, expect, it } from 'vitest'
import { maxScroll, revealRow, windowRange } from '../src/utils/virtualWindow'
import { gridMove, type GridBounds } from '../src/utils/gridNav'

const base = { scrollTop: 0, rowHeight: 40, height: 400, overscan: 5, count: 10_000 }

describe('windowRange', () => {
  it('al inicio pinta la altura visible más el overscan inferior', () => {
    expect(windowRange(base)).toEqual({ start: 0, end: 20 })
  })

  it('a mitad del recorrido pinta altura/alto + 2 * overscan filas', () => {
    expect(windowRange({ ...base, scrollTop: 40 * 500 })).toEqual({ start: 495, end: 515 })
  })

  it('no pinta más filas de las que hay y recorta el inicio al final', () => {
    expect(windowRange({ ...base, scrollTop: 40 * 9_999 })).toEqual({ start: 9_994, end: 10_000 })
    expect(windowRange({ ...base, scrollTop: 10 ** 9 })).toEqual({ start: 9_994, end: 10_000 })
    expect(windowRange({ ...base, count: 3 })).toEqual({ start: 0, end: 3 })
  })

  it('sin filas devuelve un rango vacío', () => {
    expect(windowRange({ ...base, count: 0 })).toEqual({ start: 0, end: 0 })
    expect(windowRange({ ...base, count: NaN })).toEqual({ start: 0, end: 0 })
    expect(windowRange({ ...base, count: -4 })).toEqual({ start: 0, end: 0 })
  })

  it('mientras el alto de fila es 0 solo pinta el overscan y no divide', () => {
    expect(windowRange({ ...base, rowHeight: 0 })).toEqual({ start: 0, end: 5 })
    expect(windowRange({ ...base, rowHeight: NaN, count: 2 })).toEqual({ start: 0, end: 2 })
    expect(windowRange({ ...base, rowHeight: -1 })).toEqual({ start: 0, end: 5 })
  })

  it('tolera desplazamiento negativo o no numérico', () => {
    expect(windowRange({ ...base, scrollTop: -80 })).toEqual({ start: 0, end: 20 })
    expect(windowRange({ ...base, scrollTop: NaN })).toEqual({ start: 0, end: 20 })
  })

  it('tolera overscan y alto no válidos', () => {
    expect(windowRange({ ...base, overscan: NaN })).toEqual({ start: 0, end: 10 })
    expect(windowRange({ ...base, overscan: -3 })).toEqual({ start: 0, end: 10 })
    expect(windowRange({ ...base, overscan: 2.9 })).toEqual({ start: 0, end: 14 })
    expect(windowRange({ ...base, height: -10, overscan: 1 })).toEqual({ start: 0, end: 2 })
  })

  it('con 100 000 filas el DOM sigue acotado', () => {
    const range = windowRange({ ...base, count: 100_000, scrollTop: 40 * 50_000 })
    expect(range.end - range.start).toBeLessThanOrEqual(Math.ceil(400 / 40) + 2 * 5)
  })
})

describe('revealRow', () => {
  it('no se mueve si la fila ya se ve', () => {
    expect(revealRow(5, 100, 40, 400)).toBe(100)
  })
  it('sube hasta el borde superior de una fila que quedó arriba', () => {
    expect(revealRow(1, 400, 40, 400)).toBe(40)
  })
  it('baja hasta que la fila quede al final del recuadro', () => {
    expect(revealRow(30, 0, 40, 400)).toBe(30 * 40 + 40 - 400)
  })
  it('nunca devuelve un desplazamiento negativo', () => {
    expect(revealRow(0, 50, 40, 400)).toBe(0)
    expect(revealRow(0, 0, 40, 40)).toBe(0)
  })
})

describe('maxScroll', () => {
  it('es el contenido menos el recuadro y no baja de 0', () => {
    expect(maxScroll(100, 40, 400)).toBe(3600)
    expect(maxScroll(2, 40, 400)).toBe(0)
  })
})

describe('gridMove', () => {
  const bounds: GridBounds = { minRow: 0, maxRow: 10, maxCol: 3, page: 4 }
  const pos = { row: 5, col: 1 }
  it.each([
    ['ArrowUp', { row: 4, col: 1 }],
    ['ArrowDown', { row: 6, col: 1 }],
    ['ArrowLeft', { row: 5, col: 0 }],
    ['ArrowRight', { row: 5, col: 2 }],
    ['PageUp', { row: 1, col: 1 }],
    ['PageDown', { row: 9, col: 1 }],
    ['Home', { row: 5, col: 0 }],
    ['End', { row: 5, col: 3 }],
  ])('%s', (key, expected) => {
    expect(gridMove(pos, key, false, bounds)).toEqual(expected)
  })
  it('Ctrl+Home y Ctrl+End van a las esquinas', () => {
    expect(gridMove(pos, 'Home', true, bounds)).toEqual({ row: 0, col: 0 })
    expect(gridMove(pos, 'End', true, bounds)).toEqual({ row: 10, col: 3 })
  })
  it('se detiene en los bordes', () => {
    expect(gridMove({ row: 0, col: 0 }, 'ArrowUp', false, bounds)).toEqual({ row: 0, col: 0 })
    expect(gridMove({ row: 0, col: 0 }, 'ArrowLeft', false, bounds)).toEqual({ row: 0, col: 0 })
    expect(gridMove({ row: 10, col: 3 }, 'ArrowDown', false, bounds)).toEqual({ row: 10, col: 3 })
    expect(gridMove({ row: 10, col: 3 }, 'ArrowRight', false, bounds)).toEqual({ row: 10, col: 3 })
    expect(gridMove({ row: 9, col: 0 }, 'PageDown', false, bounds)).toEqual({ row: 10, col: 0 })
    expect(gridMove({ row: 1, col: 0 }, 'PageUp', false, bounds)).toEqual({ row: 0, col: 0 })
  })
  it('un salto de página inválido se toma como una fila', () => {
    expect(gridMove(pos, 'PageDown', false, { ...bounds, page: 0 })).toEqual({ row: 6, col: 1 })
    expect(gridMove(pos, 'PageDown', false, { ...bounds, page: NaN })).toEqual({ row: 6, col: 1 })
  })
  it('con la primera fila navegable en 1 no baja de ella', () => {
    expect(gridMove({ row: 1, col: 0 }, 'ArrowUp', false, { ...bounds, minRow: 1 })).toEqual({ row: 1, col: 0 })
    expect(gridMove(pos, 'Home', true, { ...bounds, minRow: 1 })).toEqual({ row: 1, col: 0 })
  })
  it('ignora las demás teclas', () => {
    expect(gridMove(pos, 'a', false, bounds)).toBeNull()
    expect(gridMove(pos, 'Enter', false, bounds)).toBeNull()
  })
  it('con límites vacíos devuelve el origen acotado', () => {
    expect(gridMove({ row: 0, col: 0 }, 'ArrowDown', false, { minRow: 0, maxRow: 0, maxCol: 0, page: 1 })).toEqual({ row: 0, col: 0 })
  })
})
