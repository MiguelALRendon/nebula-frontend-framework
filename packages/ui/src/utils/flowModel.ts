import type { EdgeProblem, FlowEdge, FlowErrorReason, FlowModel, FlowNode } from './flowTypes'

const LIMIT = 100_000

const text = (value: unknown): string => (typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : '')

export function coordinate(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(Math.min(LIMIT, Math.max(-LIMIT, value))) : 0
}

function edgeId(taken: Set<string>, preferred: unknown, source: string, target: string): string {
  const base = text(preferred) || `${source}->${target}`
  let id = base
  for (let n = 2; taken.has(id); n += 1) id = `${base}#${n}`
  taken.add(id)
  return id
}

export function edgeProblem(nodes: FlowNode[], edges: FlowEdge[], source: string, target: string): EdgeProblem | null {
  if (source === target) return 'self'
  if (!nodes.some((node) => node.id === source) || !nodes.some((node) => node.id === target)) return 'missing'
  return edges.some((edge) => edge.source === source && edge.target === target) ? 'duplicate' : null
}

export function cleanModel(input: unknown): { model: FlowModel; errors: FlowErrorReason[] } {
  const source = (typeof input === 'object' && input !== null ? input : {}) as { nodes?: unknown; edges?: unknown }
  const errors: FlowErrorReason[] = []
  const nodes: FlowNode[] = []
  const ids = new Set<string>()
  for (const raw of Array.isArray(source.nodes) ? source.nodes : []) {
    const item = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<FlowNode>
    const id = text(item.id)
    if (id === '' || ids.has(id)) {
      if (id !== '') errors.push('duplicate-node')
      continue
    }
    ids.add(id)
    nodes.push({ id, label: text(item.label), position: { x: coordinate(item.position?.x), y: coordinate(item.position?.y) } })
  }
  const edges: FlowEdge[] = []
  const taken = new Set<string>()
  for (const raw of Array.isArray(source.edges) ? source.edges : []) {
    const item = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<FlowEdge>
    const from = text(item.source)
    const to = text(item.target)
    if (edgeProblem(nodes, edges, from, to)) {
      errors.push('invalid-edge')
      continue
    }
    edges.push({ id: edgeId(taken, item.id, from, to), source: from, target: to })
  }
  return { model: { nodes, edges }, errors }
}

export function nextNodeId(nodes: FlowNode[]): { id: string; n: number } {
  const taken = new Set(nodes.map((node) => node.id))
  let n = nodes.length + 1
  while (taken.has(`node-${n}`)) n += 1
  return { id: `node-${n}`, n }
}

export function addNode(model: FlowModel, label: (n: number) => string): { model: FlowModel; node: FlowNode } {
  const { id, n } = nextNodeId(model.nodes)
  const index = model.nodes.length
  const node: FlowNode = { id, label: label(n), position: { x: coordinate(40 + (index % 5) * 160), y: coordinate(40 + Math.floor(index / 5) * 100) } }
  return { model: { nodes: [...model.nodes, node], edges: model.edges }, node }
}

export function setPosition(model: FlowModel, id: string, x: number, y: number): FlowModel {
  return {
    nodes: model.nodes.map((node) => (node.id === id ? { ...node, position: { x: coordinate(x), y: coordinate(y) } } : node)),
    edges: model.edges,
  }
}

export function removeNode(model: FlowModel, id: string): FlowModel {
  return {
    nodes: model.nodes.filter((node) => node.id !== id),
    edges: model.edges.filter((edge) => edge.source !== id && edge.target !== id),
  }
}

export function addEdge(model: FlowModel, source: string, target: string): FlowModel {
  const id = edgeId(new Set(model.edges.map((edge) => edge.id)), undefined, source, target)
  return { nodes: model.nodes, edges: [...model.edges, { id, source, target }] }
}

export function removeEdge(model: FlowModel, id: string): FlowModel {
  return { nodes: model.nodes, edges: model.edges.filter((edge) => edge.id !== id) }
}
