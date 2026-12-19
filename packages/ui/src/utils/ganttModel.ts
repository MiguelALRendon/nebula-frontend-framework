import { clamp } from './number'
import { addDays, dayNumber, inRange, isIso } from './date/iso'
import type { EngineTask, GanttErrorReason, GanttTaskChange } from './ganttTypes'

export const MAX_TASKS = 5000
export const MAX_TASK_DAYS = 3650
export const MAX_RANGE_DAYS = 3650
const MAX_PROGRESS = 100

export interface GanttItem {
  key: string
  id: string
  name: string
  start: string
  end: string
  progress: number
  dependsOn: string[]
}

export interface GanttModel {
  items: GanttItem[]
  errors: GanttErrorReason[]
}

interface Candidate {
  id: string
  name: string
  start: string
  end: string
  progress: number
  deps: unknown
}

function readTask(raw: unknown): Candidate | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { id, name, start, end, progress, dependencies } = raw as Record<string, unknown>
  if (typeof id !== 'string' || id === '' || typeof start !== 'string' || typeof end !== 'string') return null
  if (!inRange(start) || !inRange(end) || end < start) return null
  if (dayNumber(end) - dayNumber(start) > MAX_TASK_DAYS) return null
  return {
    id,
    name: typeof name === 'string' ? name : '',
    start,
    end,
    progress: typeof progress === 'number' && Number.isFinite(progress) ? clamp(progress, 0, MAX_PROGRESS) : 0,
    deps: dependencies,
  }
}

function dropCycles(items: GanttItem[], index: Map<string, number>): boolean {
  const color = new Uint8Array(items.length)
  let dropped = false
  for (let origin = 0; origin < items.length; origin++) {
    if (color[origin] !== 0) continue
    color[origin] = 1
    const stack = [{ node: origin, next: 0 }]
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const deps = items[top.node].dependsOn
      if (top.next >= deps.length) {
        color[top.node] = 2
        stack.pop()
        continue
      }
      const target = index.get(deps[top.next]) as number
      if (color[target] === 1) {
        deps.splice(top.next, 1)
        dropped = true
      } else {
        top.next += 1
        if (color[target] === 0) {
          color[target] = 1
          stack.push({ node: target, next: 0 })
        }
      }
    }
  }
  return dropped
}

function resolveDependencies(candidates: Candidate[], items: GanttItem[], index: Map<string, number>, errors: Set<GanttErrorReason>): void {
  candidates.forEach((candidate, position) => {
    const item = items[position]
    const list = Array.isArray(candidate.deps) ? candidate.deps : []
    const unique = new Set<string>()
    for (const dependency of list) {
      if (typeof dependency !== 'string' || !index.has(dependency)) errors.add('unknown-dependency')
      else if (dependency === item.id) errors.add('dependency-cycle')
      else unique.add(dependency)
    }
    item.dependsOn.push(...unique)
  })
  if (dropCycles(items, index)) errors.add('dependency-cycle')
}

export function buildModel(input: unknown): GanttModel {
  const errors = new Set<GanttErrorReason>()
  const list = Array.isArray(input) ? input : []
  if (list.length > MAX_TASKS) errors.add('too-many-tasks')
  const seen = new Set<string>()
  const candidates: Candidate[] = []
  for (const raw of list.slice(0, MAX_TASKS)) {
    const task = readTask(raw)
    if (!task || seen.has(task.id)) errors.add('invalid-task')
    else {
      seen.add(task.id)
      candidates.push(task)
    }
  }
  const origin = candidates.reduce((least, task) => Math.min(least, dayNumber(task.start)), Number.POSITIVE_INFINITY)
  const kept = candidates.filter((task) => dayNumber(task.end) - origin <= MAX_RANGE_DAYS)
  if (kept.length !== candidates.length) errors.add('invalid-task')
  const items: GanttItem[] = kept.map((task, position) => ({
    key: `t${position}`,
    id: task.id,
    name: task.name,
    start: task.start,
    end: task.end,
    progress: task.progress,
    dependsOn: [],
  }))
  const index = new Map(items.map((item, position) => [item.id, position]))
  resolveDependencies(kept, items, index, errors)
  return { items, errors: [...errors] }
}

const escapeMarkup = (text: string): string => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

export function toEngineTasks(items: GanttItem[]): EngineTask[] {
  const keys = new Map(items.map((item) => [item.id, item.key]))
  return items.map((item) => ({
    id: item.key,
    name: escapeMarkup(item.name),
    start: item.start,
    end: item.end,
    progress: item.progress,
    dependencies: item.dependsOn.map((id) => keys.get(id) as string),
  }))
}

export function reaches(items: GanttItem[], from: string, target: string): boolean {
  const byId = new Map(items.map((item) => [item.id, item]))
  const visited = new Set<string>()
  const pending = [from]
  while (pending.length > 0) {
    const current = pending.pop() as string
    if (current === target) return true
    if (visited.has(current)) continue
    visited.add(current)
    pending.push(...(byId.get(current)?.dependsOn ?? []))
  }
  return false
}

export function linkProblem(items: GanttItem[], id: string, dependsOn: string): GanttErrorReason | null {
  const task = items.find((item) => item.id === id)
  if (!task || !items.some((item) => item.id === dependsOn) || id === dependsOn || task.dependsOn.includes(dependsOn)) return 'invalid-dependency'
  return reaches(items, dependsOn, id) ? 'dependency-cycle' : null
}

export function shiftDates(item: GanttItem, startDays: number, endDays: number): GanttTaskChange | null {
  const start = addDays(item.start, startDays)
  const end = addDays(item.end, endDays)
  if (!inRange(start) || !inRange(end) || end < start) return null
  return { id: item.id, start, end }
}

export function linkCandidates(items: GanttItem[], id: string): GanttItem[] {
  const dependents = new Map<string, string[]>()
  for (const item of items) {
    for (const dependency of item.dependsOn) dependents.set(dependency, [...(dependents.get(dependency) ?? []), item.id])
  }
  const blocked = new Set([id])
  const pending = [id]
  while (pending.length > 0) {
    for (const next of dependents.get(pending.pop() as string) ?? []) {
      if (!blocked.has(next)) {
        blocked.add(next)
        pending.push(next)
      }
    }
  }
  const own = items.find((item) => item.id === id)?.dependsOn ?? []
  return items.filter((item) => !blocked.has(item.id) && !own.includes(item.id))
}
