import { describe, expect, it } from 'vitest'
import {
  cellDelta,
  columnCount,
  MAX_ROWS,
  MAX_Y,
  moveWidget,
  reorderWidget,
  resizeWidget,
  sameLayout,
  sanitizeLayout,
  snapToGrid,
  stackOrder,
  type BoardWidget,
} from '../src/utils/gridLayout'

const widget = (id: string, x: number, y: number, w = 4, h = 2): BoardWidget => ({ id, x, y, w, h })
const overlapping = (items: BoardWidget[]) =>
  items.some((a, i) => items.some((b, j) => i < j && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h))

describe('gridLayout', () => {
  it('columnCount acepta enteros de 1 a 24 y cae a 12 con basura', () => {
    expect([columnCount(6), columnCount(0), columnCount(99), columnCount(NaN), columnCount('x'), columnCount(undefined), columnCount(5.6)]).toEqual([
      6, 1, 24, 12, 12, 12, 6,
    ])
  })

  it('snapToGrid redondea, acota y no deja pasar valores no finitos', () => {
    expect([
      snapToGrid(2.4, 0, 5),
      snapToGrid(2.5, 0, 5),
      snapToGrid(-3, 0, 5),
      snapToGrid(9, 0, 5),
      snapToGrid(NaN, 1, 5),
      snapToGrid(Infinity, 1, 5),
    ]).toEqual([2, 3, 0, 5, 1, 1])
  })

  it('cellDelta es cero con medida inválida', () => {
    expect([
      cellDelta(100, 50),
      cellDelta(24, 50),
      cellDelta(26, 50),
      cellDelta(-80, 50),
      cellDelta(100, 0),
      cellDelta(100, -5),
      cellDelta(100, NaN),
      cellDelta(NaN, 50),
    ]).toEqual([2, 0, 1, -2, 0, 0, 0, 0])
  })

  it('sanitizeLayout descarta entradas inválidas y repetidas', () => {
    const duplicated: string[] = []
    const result = sanitizeLayout([widget('a', 0, 0), null, 5, { id: '', x: 0, y: 0, w: 1, h: 1 }, { id: 7 }, widget('a', 8, 8), widget('b', 4, 0)], 12, (id) =>
      duplicated.push(id),
    )
    expect(result.map((item) => item.id)).toEqual(['a', 'b'])
    expect(result[0]).toMatchObject({ x: 0, y: 0 })
    expect(duplicated).toEqual(['a'])
    expect(sanitizeLayout('no', 12)).toEqual([])
    expect(sanitizeLayout(undefined, 12)).toEqual([])
  })

  it('sanitizeLayout acota lo que queda fuera de la rejilla y resuelve los solapes', () => {
    const result = sanitizeLayout(
      [{ id: 'a', x: 15, y: 0, w: 4, h: 2 }, { id: 'b', x: -3, y: -5, w: 99, h: 99 }, { id: 'c', x: NaN, y: Infinity, w: NaN, h: NaN }, widget('d', 0, 0)],
      12,
    )
    expect(result.find((item) => item.id === 'a')!.x).toBe(8)
    const b = result.find((item) => item.id === 'b')!
    expect([b.w, b.h]).toEqual([12, MAX_ROWS])
    expect(result.find((item) => item.id === 'c')).toMatchObject({ w: 1, h: 1 })
    expect(result.every((item) => item.y <= MAX_Y + MAX_ROWS * 4)).toBe(true)
    expect(overlapping(result)).toBe(false)
  })

  it('sanitizeLayout conserva el título y el orden de entrada', () => {
    const result = sanitizeLayout([{ ...widget('z', 0, 4), title: 'Zeta' }, widget('a', 0, 0)], 12)
    expect(result.map((item) => item.id)).toEqual(['z', 'a'])
    expect(result[0].title).toBe('Zeta')
  })

  it('moveWidget deja el widget en la rejilla: x=15 en 12 columnas queda en 12 - w', () => {
    const moved = moveWidget([widget('a', 0, 0)], 'a', 15, 0, 12)
    expect(moved[0].x).toBe(8)
    expect(moveWidget([widget('a', 3, 3)], 'a', -4, -4, 12)[0]).toMatchObject({ x: 0, y: 0 })
    expect(moveWidget([widget('a', 0, 0)], 'a', 2.6, 1.4, 12)[0]).toMatchObject({ x: 3, y: 1 })
  })

  it('moveWidget empuja hacia abajo al widget desplazado y deja fijo al movido', () => {
    const items = [widget('a', 0, 0), widget('b', 0, 2)]
    const moved = moveWidget(items, 'b', 0, 0, 12)
    expect(moved.find((item) => item.id === 'b')).toMatchObject({ x: 0, y: 0 })
    expect(moved.find((item) => item.id === 'a')!.y).toBe(2)
    expect(overlapping(moved)).toBe(false)
  })

  it('moveWidget empuja en cascada a tres widgets sin solapes', () => {
    const items = [widget('a', 0, 0), widget('b', 0, 2), widget('c', 0, 4), widget('d', 4, 0)]
    const moved = moveWidget(items, 'd', 0, 0, 12)
    expect(overlapping(moved)).toBe(false)
    expect(moved.find((item) => item.id === 'd')).toMatchObject({ x: 0, y: 0 })
    expect(moved.map((item) => item.y)).toEqual([2, 4, 6, 0])
  })

  it('moveWidget no muta la entrada y con un id ausente la devuelve igual', () => {
    const items = [widget('a', 0, 0), widget('b', 0, 2)]
    const copy = JSON.parse(JSON.stringify(items))
    moveWidget(items, 'b', 0, 0, 12)
    expect(items).toEqual(copy)
    expect(moveWidget(items, 'nada', 1, 1, 12)).toBe(items)
  })

  it('resizeWidget no pasa de columns - x ni baja de 1 y empuja a los demás', () => {
    const items = [widget('a', 6, 0), widget('b', 6, 2)]
    expect(resizeWidget(items, 'a', 20, 2, 12)[0].w).toBe(6)
    expect(resizeWidget(items, 'a', 0, 0, 12)[0]).toMatchObject({ w: 1, h: 1 })
    expect(resizeWidget(items, 'a', 4, 99, 12)[0].h).toBe(MAX_ROWS)
    const taller = resizeWidget(items, 'a', 4, 4, 12)
    expect(taller.find((item) => item.id === 'b')!.y).toBe(4)
    expect(overlapping(taller)).toBe(false)
    expect(items[0].h).toBe(2)
    expect(resizeWidget(items, 'nada', 1, 1, 12)).toBe(items)
  })

  it('stackOrder ordena por y y luego por x sin mutar', () => {
    const items = [widget('c', 4, 2), widget('a', 0, 0), widget('b', 4, 0)]
    expect(stackOrder(items).map((item) => item.id)).toEqual(['a', 'b', 'c'])
    expect(items.map((item) => item.id)).toEqual(['c', 'a', 'b'])
  })

  it('reorderWidget intercambia con el vecino de la pila y respeta los extremos', () => {
    const items = [widget('a', 0, 0), widget('b', 0, 2), widget('c', 0, 4)]
    const down = reorderWidget(items, 'a', 1, 12)
    expect(stackOrder(down).map((item) => item.id)).toEqual(['b', 'a', 'c'])
    expect(overlapping(down)).toBe(false)
    expect(stackOrder(reorderWidget(items, 'c', -1, 12)).map((item) => item.id)).toEqual(['a', 'c', 'b'])
    expect(reorderWidget(items, 'a', -1, 12)).toBe(items)
    expect(reorderWidget(items, 'c', 1, 12)).toBe(items)
    expect(reorderWidget(items, 'nada', 1, 12)).toBe(items)
  })

  it('reorderWidget con widgets de distinto ancho sigue sin solapes', () => {
    const items = [widget('a', 0, 0, 12, 1), widget('b', 8, 1, 4, 2)]
    const swapped = reorderWidget(items, 'b', -1, 12)
    expect(overlapping(swapped)).toBe(false)
    expect(stackOrder(swapped)[0].id).toBe('b')
  })

  it('sameLayout compara posición y tamaño por orden', () => {
    expect(sameLayout([widget('a', 0, 0)], [widget('a', 0, 0)])).toBe(true)
    expect(sameLayout([widget('a', 0, 0)], [widget('a', 1, 0)])).toBe(false)
    expect(sameLayout([widget('a', 0, 0)], [widget('a', 0, 1)])).toBe(false)
    expect(sameLayout([widget('a', 0, 0)], [widget('a', 0, 0, 5)])).toBe(false)
    expect(sameLayout([widget('a', 0, 0)], [widget('a', 0, 0, 4, 3)])).toBe(false)
    expect(sameLayout([widget('a', 0, 0)], [widget('b', 0, 0)])).toBe(false)
    expect(sameLayout([widget('a', 0, 0)], [])).toBe(false)
  })
})
