import type { QueryCondition, QueryField, QueryGroup } from '@miguelalrendon/ui'
import { clients, statusMeta, type Project } from '@/data/mock'

type Value = string | number
type Test = (project: Project) => boolean

export const projectFields: QueryField[] = [
  { key: 'status', label: 'Estado', type: 'enum', options: Object.entries(statusMeta).map(([value, meta]) => ({ value, label: meta.label })) },
  { key: 'priority', label: 'Prioridad', type: 'enum', options: ['Alta', 'Media', 'Baja'].map((value) => ({ value, label: value })) },
  { key: 'client', label: 'Cliente', type: 'enum', options: clients.map((client) => ({ value: client.id, label: client.name })) },
  { key: 'progress', label: 'Progreso (%)', type: 'number' },
  { key: 'budget', label: 'Presupuesto', type: 'number' },
]

export const emptyQuery = (): QueryGroup => ({ id: 'g0', combinator: 'and', children: [] })

const comparisons: Record<string, (actual: Value, wanted: Value) => boolean> = {
  eq: (actual, wanted) => String(actual) === String(wanted),
  neq: (actual, wanted) => String(actual) !== String(wanted),
  gte: (actual, wanted) => Number(actual) >= Number(wanted),
  lte: (actual, wanted) => Number(actual) <= Number(wanted),
}

const isComplete = (condition: QueryCondition) => condition.value !== null && condition.value !== ''

function compile(node: QueryCondition | QueryGroup): Test | null {
  if (!('children' in node)) {
    return isComplete(node) ? (project) => comparisons[node.operator](project[node.field as keyof Project] as Value, node.value!) : null
  }
  const tests = node.children.map(compile).filter((test) => test !== null)
  if (!tests.length) return null
  return node.combinator === 'and' ? (project) => tests.every((test) => test(project)) : (project) => tests.some((test) => test(project))
}

export const queryTest = (query: QueryGroup): Test => compile(query) ?? (() => true)

export const countConditions = (node: QueryCondition | QueryGroup): number =>
  'children' in node ? node.children.reduce((total, child) => total + countConditions(child), 0) : Number(isComplete(node))
