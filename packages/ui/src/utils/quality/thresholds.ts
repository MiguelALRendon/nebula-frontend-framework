export const COVERAGE_MIN = 80
export const MUTATION_MIN = 60
export const COVERAGE_METRICS = ['lines', 'branches', 'functions', 'statements'] as const

const SOURCE_PREFIX = 'packages/ui/src/'
const ENTRY_POINT = 'packages/ui/src/index.ts'
const VALID_STATUSES = new Set(['Killed', 'Timeout', 'Survived', 'NoCoverage'])
const DETECTED_STATUSES = new Set(['Killed', 'Timeout'])

type Metric = (typeof COVERAGE_METRICS)[number]
export type CoverageSummary = Record<string, Partial<Record<Metric, { pct: unknown }>>>
export interface MutationReport { files: Record<string, { mutants: { status: string }[] }> }
export interface MutationEvaluation { failures: string[]; scores: Record<string, number | null> }

const normalize = (path: string): string => path.replace(/\\/g, '/').replace(/^\.\//, '')

export function isTrackedSource(path: string): boolean {
  const file = normalize(path)
  if (!file.startsWith(SOURCE_PREFIX) || file === ENTRY_POINT) return false
  if (file.endsWith('.story.vue') || file.endsWith('.d.ts')) return false
  return file.endsWith('.ts') || file.endsWith('.vue')
}

export function parseLines(output: string): string[] {
  return output.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== '')
}

export function selectChangedFiles(...lists: string[][]): string[] {
  const files = lists.flat().map(normalize).filter(isTrackedSource)
  return [...new Set(files)].sort()
}

export function findCoverage(file: string, summary: CoverageSummary, root: string): CoverageSummary[string] | undefined {
  const base = normalize(root).replace(/\/$/, '')
  const byPath = new Map(Object.entries(summary).map(([key, value]) => [normalize(key), value]))
  return byPath.get(`${base}/${file}`) ?? byPath.get(file)
}

export function evaluateCoverage(files: string[], summary: CoverageSummary, root: string, min: number = COVERAGE_MIN): string[] {
  const failures: string[] = []
  for (const file of files) {
    const entry = findCoverage(file, summary, root)
    if (!entry) {
      failures.push(`${file}: ausente del reporte de cobertura`)
      continue
    }
    for (const metric of COVERAGE_METRICS) {
      const pct = entry[metric]?.pct
      if (typeof pct !== 'number' || Number.isNaN(pct)) failures.push(`${file}: ${metric} ilegible en el reporte de cobertura`)
      else if (pct < min) failures.push(`${file}: ${metric} ${pct}% < ${min}%`)
    }
  }
  return failures
}

export function mutationScore(statuses: string[]): number | null {
  const valid = statuses.filter((status) => VALID_STATUSES.has(status))
  if (valid.length === 0) return null
  const detected = valid.filter((status) => DETECTED_STATUSES.has(status)).length
  return (detected * 100) / valid.length
}

export function evaluateMutation(files: string[], report: MutationReport, min: number = MUTATION_MIN): MutationEvaluation {
  const byPath = new Map(Object.entries(report.files).map(([key, value]) => [normalize(key), value]))
  const failures: string[] = []
  const scores: Record<string, number | null> = {}
  for (const file of files) {
    const reported = byPath.get(file)?.mutants.map((mutant) => mutant.status)
    const score = reported === undefined ? null : mutationScore(reported)
    scores[file] = score
    if (reported === undefined) failures.push(`${file}: ausente del reporte de mutacion`)
    else if (score !== null && score < min) failures.push(`${file}: mutacion ${score.toFixed(2)}% < ${min}%`)
  }
  return { failures, scores }
}

export function buildStrykerConfig(base: Record<string, unknown>, files: string[]): Record<string, unknown> {
  const { $schema: _schema, ...rest } = base
  const reporters = Array.isArray(base.reporters) ? (base.reporters as string[]) : []
  return {
    ...rest,
    mutate: [...files],
    reporters: [...new Set([...reporters, 'json'])],
    vitest: { ...(base.vitest as Record<string, unknown> | undefined), related: false },
  }
}

export function parseArgs(argv: string[], fallback: string = 'main'): { base: string } {
  let base = fallback
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]
    if (arg === '--base') {
      const value = argv[++index]
      if (value === undefined || value === '' || value.startsWith('--')) throw new Error('--base requiere una referencia')
      base = value
    } else if (arg.startsWith('--base=') && arg.length > '--base='.length) {
      base = arg.slice('--base='.length)
    } else {
      throw new Error(`argumento desconocido: ${arg}`)
    }
  }
  return { base }
}
