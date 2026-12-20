import { COVERAGE_METRICS, COVERAGE_MIN, findCoverage, MUTATION_MIN, type CoverageSummary } from './thresholds'

export interface ComponentRef {
  name: string
  file: string
}
export interface BaselineRow extends ComponentRef {
  coverage: Record<string, number | null>
  mutation: number | null
  wcag: string
}

const EXPORT_PATTERN = /export\s*\{\s*default\s+as\s+(\w+)\s*\}\s*from\s*['"]\.\/((?:components|charts)\/\w+\.vue)['"]/g

export function exportedComponents(indexSource: string): ComponentRef[] {
  return [...indexSource.matchAll(EXPORT_PATTERN)].map((match) => ({ name: match[1], file: `packages/ui/src/${match[2]}` }))
}

export function coverageOf(file: string, summary: CoverageSummary, root: string): Record<string, number | null> {
  const entry = findCoverage(file, summary, root)
  return Object.fromEntries(
    COVERAGE_METRICS.map((metric) => {
      const pct = entry?.[metric]?.pct
      return [metric, typeof pct === 'number' && !Number.isNaN(pct) ? pct : null]
    }),
  )
}

const WCAG_LINE = /^Auditoria WCAG 2\.2 AA:\s*(pendiente|pasada\s*\(\d{4}-\d{2}-\d{2}\))\s*$/m
export const WCAG_PENDING = 'pendiente'

export function wcagStatus(registry: string | undefined): string {
  const match = registry === undefined ? null : WCAG_LINE.exec(registry)
  return match ? match[1].replace(/\s+/g, ' ') : WCAG_PENDING
}

const cell = (value: number | null, missing: string): string => (value === null ? missing : `${value.toFixed(2)} %`)

export function renderBaseline(rows: BaselineRow[], date: string): string {
  const header = [
    '---',
    'id: ref-baseline-calidad',
    'title: Linea base de calidad de los componentes',
    'type: reference',
    'status: current',
    'source: code',
    `last_verified: ${date}`,
    'symbols: [scripts/baseline-report.mjs, stryker-config.json, vitest.config.ts]',
    'related: [adr-0012]',
    '---',
    '',
    '# Linea base de calidad de los componentes',
    '',
    `Generada por \`npm run baseline -w @miguelalrendon/ui\` el ${date}. Umbral exigido al cierre de la epica: ${COVERAGE_MIN} % de cobertura y ${MUTATION_MIN} % de mutacion (AC-056.3).`,
    '',
    `| Componente | Archivo | ${COVERAGE_METRICS.join(' | ')} | Mutacion | Auditoria WCAG 2.2 AA |`,
    `|---|---|${COVERAGE_METRICS.map(() => '---').join('|')}|---|---|`,
  ]
  const body = rows.map(
    (row) =>
      `| ${row.name} | \`${row.file}\` | ${COVERAGE_METRICS.map((metric) => cell(row.coverage[metric] ?? null, 'sin dato')).join(' | ')} | ${cell(row.mutation, 'sin mutantes validos')} | ${row.wcag} |`,
  )
  return `${[...header, ...body].join('\n')}\n`
}
