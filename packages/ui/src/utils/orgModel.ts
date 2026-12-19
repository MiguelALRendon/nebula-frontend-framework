export interface OrgNode {
  id: string
  parentId: string | null
  name: string
  title?: string
  hue?: number
}

export type OrgErrorReason = 'invalid-node' | 'orphan-node' | 'cycle' | 'too-many-nodes' | 'too-deep'

export const MAX_ORG_NODES = 5000
export const MAX_ORG_DEPTH = 50

export interface OrgItem {
  key: string
  id: string
  name: string
  title: string
  hue: number | undefined
  depth: number
  position: number
  siblings: number
  children: OrgItem[]
}

export interface OrgModel {
  roots: OrgItem[]
  count: number
  errors: OrgErrorReason[]
}

interface Entry {
  id: string
  parentId: string | null
  name: string
  title: string
  hue: number | undefined
}

function readEntry(raw: unknown): Entry | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { id, parentId, name, title, hue } = raw as Record<string, unknown>
  if (typeof id !== 'string' || id === '') return null
  return {
    id,
    parentId: typeof parentId === 'string' && parentId !== '' ? parentId : null,
    name: typeof name === 'string' ? name : '',
    title: typeof title === 'string' ? title : '',
    hue: typeof hue === 'number' && Number.isFinite(hue) ? hue : undefined,
  }
}

function reachable(roots: Entry[], childrenOf: Map<string, Entry[]>): number {
  let reached = 0
  const stack = [...roots]
  while (stack.length > 0) {
    reached += 1
    stack.push(...(childrenOf.get((stack.pop() as Entry).id) ?? []))
  }
  return reached
}

export function buildOrgModel(input: unknown): OrgModel {
  const errors = new Set<OrgErrorReason>()
  const list = Array.isArray(input) ? input : []
  if (list.length > MAX_ORG_NODES) errors.add('too-many-nodes')
  const entries = new Map<string, Entry>()
  for (const raw of list.slice(0, MAX_ORG_NODES)) {
    const entry = readEntry(raw)
    if (!entry || entries.has(entry.id)) errors.add('invalid-node')
    else entries.set(entry.id, entry)
  }
  const childrenOf = new Map<string, Entry[]>()
  const roots: Entry[] = []
  for (const entry of entries.values()) {
    if (entry.parentId !== null && entries.has(entry.parentId)) childrenOf.set(entry.parentId, [...(childrenOf.get(entry.parentId) ?? []), entry])
    else {
      if (entry.parentId !== null) errors.add('orphan-node')
      roots.push(entry)
    }
  }
  let count = 0
  const make = (entry: Entry, depth: number, position: number, siblings: number): OrgItem => {
    const item: OrgItem = {
      key: `n${count++}`,
      id: entry.id,
      name: entry.name,
      title: entry.title,
      hue: entry.hue,
      depth,
      position,
      siblings,
      children: [],
    }
    return item
  }
  const forest = roots.map((root, position) => make(root, 0, position, roots.length))
  const pending = forest.map((item, position) => ({ item, entry: roots[position] }))
  while (pending.length > 0) {
    const { item, entry } = pending.pop() as { item: OrgItem; entry: Entry }
    const kids = childrenOf.get(entry.id) ?? []
    if (item.depth + 1 >= MAX_ORG_DEPTH) {
      if (kids.length > 0) errors.add('too-deep')
      continue
    }
    item.children = kids.map((kid, position) => make(kid, item.depth + 1, position, kids.length))
    item.children.forEach((child, position) => pending.push({ item: child, entry: kids[position] }))
  }
  if (reachable(roots, childrenOf) < entries.size) errors.add('cycle')
  return { roots: forest, count, errors: [...errors] }
}

export function visibleItems(roots: OrgItem[], open: ReadonlySet<string>): OrgItem[] {
  const out: OrgItem[] = []
  const stack = [...roots].reverse()
  while (stack.length > 0) {
    const item = stack.pop() as OrgItem
    out.push(item)
    if (open.has(item.id)) stack.push(...[...item.children].reverse())
  }
  return out
}

export function parentMap(roots: OrgItem[]): Map<string, OrgItem> {
  const parents = new Map<string, OrgItem>()
  const stack = [...roots]
  while (stack.length > 0) {
    const item = stack.pop() as OrgItem
    for (const child of item.children) parents.set(child.key, item)
    stack.push(...item.children)
  }
  return parents
}

export function branchIds(roots: OrgItem[]): string[] {
  const ids: string[] = []
  const stack = [...roots]
  while (stack.length > 0) {
    const item = stack.pop() as OrgItem
    if (item.children.length > 0) ids.push(item.id)
    stack.push(...item.children)
  }
  return ids
}
