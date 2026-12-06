export interface Weight { js: number; css: number }
export interface EntryLimit extends Partial<Weight> { motivo?: string }
export interface Budget { base: Weight; tope: Weight; entradas?: Record<string, EntryLimit> }
export interface BudgetEvaluation { exitCode: 0 | 1 | 2; failures: string[]; limit: Weight }
export interface ChunkInfo { fileName: string; isEntry: boolean; imports: string[]; dynamicImports: string[]; moduleIds: string[] }
export interface ChunkSplit { initial: ChunkInfo[]; deferred: ChunkInfo[] }
export interface PerfArgs { names: string[]; heavy: string[]; entries?: string; budget?: string }

const DIMENSIONS = ['js', 'css'] as const
const VALUE_FLAGS = ['--heavy', '--entries', '--budget'] as const
const normalize = (path: string): string => path.replace(/\\/g, '/')

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isSize = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0

function parseWeight(value: unknown, label: string): Weight {
  if (!isRecord(value)) throw new Error(`perf-budget: falta ${label}`)
  for (const key of DIMENSIONS) {
    if (!isSize(value[key])) throw new Error(`perf-budget: ${label}.${key} debe ser un numero finito mayor o igual que 0`)
  }
  return { js: value.js as number, css: value.css as number }
}

export function validateBudget(raw: unknown, knownEntries: readonly string[]): Budget {
  if (!isRecord(raw)) throw new Error('perf-budget: debe ser un objeto')
  const base = parseWeight(raw.base, 'base')
  const tope = parseWeight(raw.tope, 'tope')
  for (const key of DIMENSIONS) {
    if (base[key] > tope[key]) throw new Error(`perf-budget: base.${key} no puede superar tope.${key}`)
  }
  const entradas = raw.entradas ?? {}
  if (!isRecord(entradas)) throw new Error('perf-budget: entradas debe ser un objeto')
  for (const [name, entry] of Object.entries(entradas)) {
    if (!knownEntries.includes(name)) throw new Error(`perf-budget: entradas.${name} no existe en perf-entries.json`)
    if (!isRecord(entry)) throw new Error(`perf-budget: entradas.${name} debe ser un objeto`)
    for (const key of DIMENSIONS) {
      if (entry[key] !== undefined && !isSize(entry[key])) throw new Error(`perf-budget: entradas.${name}.${key} debe ser un numero finito mayor o igual que 0`)
    }
    if (entry.motivo !== undefined && typeof entry.motivo !== 'string') throw new Error(`perf-budget: entradas.${name}.motivo debe ser texto`)
  }
  return { base, tope, entradas: entradas as Record<string, EntryLimit> }
}

export function limitFor(name: string, budget: Budget): Weight {
  const entry = budget.entradas?.[name]
  return { js: entry?.js ?? budget.base.js, css: entry?.css ?? budget.base.css }
}

export function evaluarPresupuesto(name: string, weight: Weight, budget: Budget): BudgetEvaluation {
  const limit = limitFor(name, budget)
  const motivo = budget.entradas?.[name]?.motivo
  const overTope: string[] = []
  const overLimit: string[] = []
  for (const key of DIMENSIONS) {
    if (limit[key] > budget.tope[key]) overTope.push(`${name}: limite ${key} ${limit[key]} kB supera el tope de ${budget.tope[key]} kB`)
    if (weight[key] > budget.tope[key]) overTope.push(`${name}: ${key} ${weight[key]} kB supera el tope de ${budget.tope[key]} kB`)
    if (weight[key] > limit[key]) overLimit.push(`${name}: ${key} ${weight[key]} kB supera el limite de ${limit[key]} kB`)
    if (limit[key] > budget.base[key] && (motivo === undefined || motivo.trim() === '')) {
      overLimit.push(`${name}: limite ${key} ${limit[key]} kB mayor que la base ${budget.base[key]} kB sin motivo`)
    }
  }
  if (overTope.length > 0) return { exitCode: 2, failures: [...overTope, ...overLimit], limit }
  if (overLimit.length > 0) return { exitCode: 1, failures: overLimit, limit }
  return { exitCode: 0, failures: [], limit }
}

export function heavyMarkers(patterns: string[]): string[] {
  return patterns.map((pattern) => `node_modules/${normalize(pattern).replace(/\/?$/, '/')}`)
}

export function detectHeavy(moduleIds: string[], markers: string[]): string[] {
  const found = moduleIds.map(normalize).filter((id) => markers.some((marker) => id.includes(marker)))
  return [...new Set(found)].sort()
}

export function splitChunks(chunks: ChunkInfo[]): ChunkSplit {
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]))
  const initial = new Set<string>()
  const pending = chunks.filter((chunk) => chunk.isEntry).map((chunk) => chunk.fileName)
  for (let name = pending.pop(); name !== undefined; name = pending.pop()) {
    if (initial.has(name) || !byName.has(name)) continue
    initial.add(name)
    pending.push(...byName.get(name)!.imports)
  }
  return {
    initial: chunks.filter((chunk) => initial.has(chunk.fileName)),
    deferred: chunks.filter((chunk) => !initial.has(chunk.fileName)),
  }
}

export function parsePerfArgs(argv: string[]): PerfArgs {
  const result: PerfArgs = { names: [], heavy: [] }
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]
    if (!arg.startsWith('--')) {
      result.names.push(arg)
      continue
    }
    const flag = VALUE_FLAGS.find((candidate) => arg === candidate || arg.startsWith(`${candidate}=`))
    if (flag === undefined) throw new Error(`argumento desconocido: ${arg}`)
    const value = arg === flag ? argv[++index] : arg.slice(flag.length + 1)
    if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`${flag} requiere un valor`)
    if (flag === '--heavy') result.heavy.push(value)
    else if (flag === '--entries') result.entries = value
    else result.budget = value
  }
  return result
}

export function selectEntries(all: Record<string, string>, names: string[]): Record<string, string> {
  if (names.length === 0) return all
  const unknown = names.filter((name) => !Object.hasOwn(all, name))
  if (unknown.length > 0) throw new Error(`entrada desconocida: ${unknown.join(', ')}`)
  return Object.fromEntries(names.map((name) => [name, all[name]]))
}
