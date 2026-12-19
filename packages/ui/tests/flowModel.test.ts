import { describe, expect, it } from 'vitest'
import { addEdge, addNode, cleanModel, coordinate, edgeProblem, nextNodeId, removeEdge, removeNode, setPosition } from '../src/utils/flowModel'
import type { FlowModel } from '../src/utils/flowTypes'

const base = (): FlowModel => ({
  nodes: [
    { id: 'a', label: 'A', position: { x: 0, y: 0 } },
    { id: 'b', label: 'B', position: { x: 10, y: 20 } },
    { id: 'c', label: 'C', position: { x: 30, y: 40 } },
  ],
  edges: [
    { id: 'e1', source: 'a', target: 'b' },
    { id: 'e2', source: 'b', target: 'c' },
  ],
})

describe('coordinate', () => {
  it.each([
    [5.6, 6],
    [Number.NaN, 0],
    [Infinity, 0],
    ['7', 0],
    [undefined, 0],
    [1e12, 100_000],
    [-1e12, -100_000],
  ])('%j da %j', (value, expected) => {
    expect(coordinate(value)).toBe(expected)
  })
})

describe('edgeProblem', () => {
  it('detecta autoconexión, nodo inexistente y duplicado', () => {
    const { nodes, edges } = base()
    expect(edgeProblem(nodes, edges, 'a', 'a')).toBe('self')
    expect(edgeProblem(nodes, edges, 'a', 'zz')).toBe('missing')
    expect(edgeProblem(nodes, edges, 'zz', 'a')).toBe('missing')
    expect(edgeProblem(nodes, edges, 'a', 'b')).toBe('duplicate')
    expect(edgeProblem(nodes, edges, 'b', 'a')).toBeNull()
    expect(edgeProblem(nodes, edges, 'a', 'c')).toBeNull()
  })
})

describe('cleanModel', () => {
  it('conserva un modelo válido', () => {
    expect(cleanModel(base())).toEqual({ model: base(), errors: [] })
  })

  it('omite ids repetidos y avisa', () => {
    const { model, errors } = cleanModel({ nodes: [...base().nodes, { id: 'a', label: 'otra', position: { x: 1, y: 1 } }], edges: [] })
    expect(model.nodes).toHaveLength(3)
    expect(model.nodes[0].label).toBe('A')
    expect(errors).toEqual(['duplicate-node'])
  })

  it('descarta aristas inválidas y avisa de cada una', () => {
    const { model, errors } = cleanModel({
      nodes: base().nodes,
      edges: [
        { id: 'x', source: 'a', target: 'a' },
        { id: 'y', source: 'a', target: 'nada' },
        { id: 'z', source: 'a', target: 'b' },
        { id: 'w', source: 'a', target: 'b' },
      ],
    })
    expect(model.edges).toEqual([{ id: 'z', source: 'a', target: 'b' }])
    expect(errors).toEqual(['invalid-edge', 'invalid-edge', 'invalid-edge'])
  })

  it('asigna ids únicos a aristas sin id o repetidos', () => {
    const { model } = cleanModel({
      nodes: base().nodes,
      edges: [
        { source: 'a', target: 'b' },
        { id: 'a->b', source: 'b', target: 'c' },
        { id: 'a->b', source: 'a', target: 'c' },
      ],
    })
    expect(model.edges.map((edge) => edge.id)).toEqual(['a->b', 'a->b#2', 'a->b#3'])
  })

  it.each([null, undefined, 5, 'x', [], {}, { nodes: 'x', edges: 7 }])('tolera la entrada hostil %j', (input) => {
    expect(cleanModel(input)).toEqual({ model: { nodes: [], edges: [] }, errors: [] })
  })

  it('normaliza etiquetas, posiciones y elementos no objeto', () => {
    const { model } = cleanModel({
      nodes: [null, 5, { id: '', label: 'sin id' }, { id: 7, label: 3, position: { x: 'a', y: 1e9 } }, { id: 'ok', label: { x: 1 } }],
      edges: [null, 'x'],
    })
    expect(model.nodes).toEqual([
      { id: '7', label: '3', position: { x: 0, y: 100_000 } },
      { id: 'ok', label: '', position: { x: 0, y: 0 } },
    ])
    expect(model.edges).toEqual([])
  })

  it('soporta etiquetas enormes y con marcado sin alterarlas', () => {
    const label = `<img src=x onerror=alert(1)>${'x'.repeat(5000)}`
    expect(cleanModel({ nodes: [{ id: 'a', label, position: { x: 0, y: 0 } }] }).model.nodes[0].label).toBe(label)
  })
})

describe('operaciones', () => {
  it('nextNodeId salta ids tomados', () => {
    expect(nextNodeId([])).toEqual({ id: 'node-1', n: 1 })
    expect(nextNodeId([{ id: 'node-2', label: '', position: { x: 0, y: 0 } }])).toEqual({ id: 'node-3', n: 3 })
  })

  it('addNode agrega un nodo con id único y no muta', () => {
    const model = base()
    const { model: next, node } = addNode(model, (n) => `Nodo ${n}`)
    expect(model.nodes).toHaveLength(3)
    expect(next.nodes).toHaveLength(4)
    expect(node).toEqual({ id: 'node-4', label: 'Nodo 4', position: { x: 520, y: 40 } })
    expect(addNode(next, (n) => `${n}`).node.id).toBe('node-5')
    const fifth = addNode(next, (n) => `${n}`).model
    expect(addNode(fifth, (n) => `${n}`).node.position).toEqual({ x: 40, y: 140 })
  })

  it('setPosition mueve solo ese nodo', () => {
    const next = setPosition(base(), 'b', 15.4, -3)
    expect(next.nodes.find((node) => node.id === 'b')?.position).toEqual({ x: 15, y: -3 })
    expect(next.nodes.find((node) => node.id === 'a')?.position).toEqual({ x: 0, y: 0 })
  })

  it('removeNode borra sus aristas en cascada', () => {
    const next = removeNode(base(), 'b')
    expect(next.nodes.map((node) => node.id)).toEqual(['a', 'c'])
    expect(next.edges).toEqual([])
  })

  it('addEdge y removeEdge', () => {
    const added = addEdge(base(), 'a', 'c')
    expect(added.edges.at(-1)).toEqual({ id: 'a->c', source: 'a', target: 'c' })
    expect(removeEdge(added, 'a->c').edges).toHaveLength(2)
  })
})
