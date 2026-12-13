export type QueryFieldType = 'text' | 'number' | 'enum' | 'date'
export interface QueryField {
  key: string
  label: string
  type: QueryFieldType
  options?: { value: string; label: string }[]
}
export interface QueryCondition {
  id: string
  field: string
  operator: string
  value: string | number | null
}
export type QueryCombinator = 'and' | 'or'
export interface QueryGroup {
  id: string
  combinator: QueryCombinator
  children: (QueryCondition | QueryGroup)[]
}
export type QueryNode = QueryCondition | QueryGroup

export interface QueryWords {
  combinator: (combinator: QueryCombinator) => string
  operator: (operator: string) => string
  value: (field: QueryField, value: string | number) => string
  emptyValue: string
  emptyGroup: string
}

export const OPERATORS: Record<QueryFieldType, readonly string[]> = {
  text: ['contains', 'eq', 'neq'],
  number: ['eq', 'neq', 'gte', 'lte'],
  enum: ['eq', 'neq'],
  date: ['eq', 'before', 'after'],
}

export const isGroup = (node: QueryNode): node is QueryGroup => 'children' in node

export const fieldOf = (fields: QueryField[], key: string): QueryField => fields.find((field) => field.key === key) ?? { key, label: key, type: 'text' }

const idsOf = (node: QueryNode): string[] => (isGroup(node) ? [node.id, ...node.children.flatMap(idsOf)] : [node.id])

export function freshId(root: QueryGroup, prefix: string): string {
  const used = new Set(idsOf(root))
  let index = 1
  while (used.has(`${prefix}${index}`)) index += 1
  return `${prefix}${index}`
}

export const newCondition = (id: string, field: QueryField): QueryCondition => ({ id, field: field.key, operator: OPERATORS[field.type][0], value: null })

export const newGroup = (id: string): QueryGroup => ({ id, combinator: 'and', children: [] })

export const appendChild = (group: QueryGroup, child: QueryNode): QueryGroup => ({ ...group, children: [...group.children, child] })

export const replaceChild = (group: QueryGroup, child: QueryNode): QueryGroup => ({
  ...group,
  children: group.children.map((node) => (node.id === child.id ? child : node)),
})

export const removeChild = (group: QueryGroup, id: string): QueryGroup => ({ ...group, children: group.children.filter((node) => node.id !== id) })

export function describeQuery(group: QueryGroup, fields: QueryField[], words: QueryWords): string {
  if (group.children.length === 0) return words.emptyGroup
  const parts = group.children.map((node) => {
    if (isGroup(node)) return `(${describeQuery(node, fields, words)})`
    const field = fieldOf(fields, node.field)
    const value = node.value === null || node.value === '' ? words.emptyValue : words.value(field, node.value)
    return `${field.label} ${words.operator(node.operator)} ${value}`
  })
  return parts.join(` ${words.combinator(group.combinator)} `)
}
