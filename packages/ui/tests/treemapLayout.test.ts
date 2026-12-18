import { describe, expect, it, vi } from 'vitest'
import { resetChartWarnings } from '../src/utils/chartScale'
import type { ChartNode } from '../src/utils/chartTypes'
import { MAX_TREEMAP_DEPTH, squarify, usable } from '../src/utils/treemapLayout'

const area = (rect: { width: number; height: number }) => rect.width * rect.height
const sum = (list: number[]) => list.reduce((total, value) => total + value, 0)

describe('squarify', () => {
  it('sin nodos o con un lienzo no válido devuelve vacío', () => {
    expect(squarify([], 100, 100)).toEqual([])
    expect(squarify([{ id: 'a', label: 'A', value: 1 }], 0, 100)).toEqual([])
    expect(squarify([{ id: 'a', label: 'A', value: 1 }], 100, -5)).toEqual([])
    expect(squarify([{ id: 'a', label: 'A', value: 1 }], Number.NaN, 100)).toEqual([])
    expect(squarify(undefined as never, 100, 100)).toEqual([])
  })

  it('descarta valores cero, negativos y no finitos', () => {
    const nodes = [
      { id: 'a', label: 'A', value: 0 },
      { id: 'b', label: 'B', value: -3 },
      { id: 'c', label: 'C', value: Number.NaN },
      { id: 'd', label: 'D', value: Number.POSITIVE_INFINITY },
      { id: 'e', label: 'E', value: 5 },
    ]
    expect(usable(nodes[0])).toBe(false)
    expect(squarify(nodes, 100, 50).map((rect) => rect.node.id)).toEqual(['e'])
  })

  it('un solo nodo llena todo el lienzo', () => {
    const [rect] = squarify([{ id: 'a', label: 'A', value: 7 }], 120, 80)
    expect(rect).toMatchObject({ x: 0, y: 0, width: 120, height: 80, depth: 0 })
  })

  it('la suma de áreas iguala el área total y cada área es proporcional al valor', () => {
    const nodes = [60, 30, 10, 5, 3].map((value, index) => ({ id: `n${index}`, label: `N${index}`, value }))
    const rects = squarify(nodes, 480, 300)
    expect(sum(rects.map(area))).toBeCloseTo(480 * 300, 6)
    for (const rect of rects) expect(area(rect) / (480 * 300)).toBeCloseTo(rect.node.value / 108, 6)
  })

  it('los rectángulos quedan dentro del lienzo y no se solapan', () => {
    const nodes = Array.from({ length: 9 }, (_, index) => ({ id: `n${index}`, label: `N${index}`, value: index + 1 }))
    const rects = squarify(nodes, 200, 100)
    for (const rect of rects) {
      expect(rect.x).toBeGreaterThanOrEqual(-1e-9)
      expect(rect.y).toBeGreaterThanOrEqual(-1e-9)
      expect(rect.x + rect.width).toBeLessThanOrEqual(200 + 1e-9)
      expect(rect.y + rect.height).toBeLessThanOrEqual(100 + 1e-9)
    }
    for (const [i, a] of rects.entries()) {
      for (const b of rects.slice(i + 1)) {
        const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
        const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
        expect(overlapX > 1e-9 && overlapY > 1e-9).toBe(false)
      }
    }
  })

  it('el lienzo vertical reparte en filas', () => {
    const nodes = [3, 2, 1].map((value, index) => ({ id: `n${index}`, label: `N${index}`, value }))
    const rects = squarify(nodes, 40, 200)
    expect(sum(rects.map(area))).toBeCloseTo(8000, 6)
  })

  it('los hijos quedan dentro del padre, en proporción entre ellos', () => {
    const tree = [
      {
        id: 'p',
        label: 'P',
        value: 50,
        children: [
          { id: 'a', label: 'A', value: 30 },
          { id: 'b', label: 'B', value: 10 },
          { id: 'c', label: 'C', value: 0 },
        ],
      },
      { id: 'q', label: 'Q', value: 50 },
    ]
    const rects = squarify(tree, 200, 100, 4)
    const parent = rects.find((rect) => rect.node.id === 'p')!
    const a = rects.find((rect) => rect.node.id === 'a')!
    const b = rects.find((rect) => rect.node.id === 'b')!
    expect(rects.find((rect) => rect.node.id === 'c')).toBeUndefined()
    expect([a.depth, b.depth, parent.depth]).toEqual([1, 1, 0])
    for (const child of [a, b]) {
      expect(child.x).toBeGreaterThanOrEqual(parent.x + 4 - 1e-9)
      expect(child.y).toBeGreaterThanOrEqual(parent.y + 4 - 1e-9)
      expect(child.x + child.width).toBeLessThanOrEqual(parent.x + parent.width - 4 + 1e-9)
      expect(child.y + child.height).toBeLessThanOrEqual(parent.y + parent.height - 4 + 1e-9)
    }
    expect(area(a) / area(b)).toBeCloseTo(3, 6)
  })

  it('un relleno que no cabe omite los hijos y uno inválido se toma como cero', () => {
    const tree = [{ id: 'p', label: 'P', value: 1, children: [{ id: 'a', label: 'A', value: 1 }] }]
    expect(squarify(tree, 6, 6, 4).map((rect) => rect.node.id)).toEqual(['p'])
    expect(squarify(tree, 40, 40, Number.NaN).map((rect) => rect.node.id)).toEqual(['p', 'a'])
  })
})

describe('jerarquías profundas', () => {
  const chain = (depth: number) => {
    let node: ChartNode = { id: 'leaf', label: 'hoja', value: 10 }
    for (let level = 0; level < depth; level++) node = { id: `n${level}`, label: 'nivel', value: 10, children: [node] }
    return node
  }

  it('una cadena de miles de niveles no desborda la pila, se recorta y avisa una vez', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    resetChartWarnings()
    const rects = squarify([chain(5000)], 480, 300, 0)
    expect(rects).toHaveLength(MAX_TREEMAP_DEPTH)
    expect(Math.max(...rects.map((rect) => rect.depth))).toBe(MAX_TREEMAP_DEPTH - 1)
    squarify([chain(5000)], 480, 300, 0)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it('un nodo que se contiene a sí mismo termina', () => {
    const loop: ChartNode = { id: 'loop', label: 'ciclo', value: 5, children: [] }
    loop.children = [loop]
    expect(squarify([loop], 100, 100)).toHaveLength(MAX_TREEMAP_DEPTH)
  })

  it('valores fuera del rango seguro se descartan', () => {
    expect(squarify([{ id: 'a', label: 'A', value: 1e308 }], 100, 100)).toEqual([])
    expect(squarify([{ id: 'a', label: 'A', value: 1e-320 }], 100, 100)).toEqual([])
    const rects = squarify(
      [
        { id: 'a', label: 'A', value: 1e-320 },
        { id: 'b', label: 'B', value: 4 },
      ],
      100,
      100,
    )
    expect(rects.map((rect) => rect.node.id)).toEqual(['b'])
    expect(rects.every((rect) => [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite))).toBe(true)
  })
})
