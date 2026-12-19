import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Given, Then, When } from '@cucumber/cucumber'
import { COVERAGE_METRICS, evaluateCoverage, evaluateMutation, type CoverageSummary, type MutationReport } from '../../packages/ui/src/utils/quality/thresholds'
import { exportedComponents } from '../../packages/ui/src/utils/quality/baseline'

const ROOT = '/repo'

interface QualityWorld {
  changed: string[]
  summary: CoverageSummary
  report: MutationReport
  failures: string[]
  evaluated: boolean
}

const prepare = (world: QualityWorld) => {
  world.changed ??= []
  world.summary ??= {}
  world.report ??= { files: {} }
  world.failures ??= []
  world.evaluated ??= false
}

const mutantsAt = (score: number) => {
  const detected = Array.from({ length: score }, () => ({ status: 'Killed' }))
  const missed = Array.from({ length: 100 - score }, () => ({ status: 'Survived' }))
  return [...detected, ...missed]
}

const coverageAt = (pct: number) => Object.fromEntries(COVERAGE_METRICS.map((metric) => [metric, { pct }]))

Given('el archivo cambiado {string} con {string} % de cobertura', function (this: QualityWorld, file: string, pct: string) {
  prepare(this)
  this.changed.push(file)
  this.summary[`${ROOT}/${file}`] = coverageAt(Number(pct))
})

Given('el archivo no cambiado {string} con {string} % de cobertura', function (this: QualityWorld, file: string, pct: string) {
  prepare(this)
  this.summary[`${ROOT}/${file}`] = coverageAt(Number(pct))
})

Given('el archivo cambiado {string} ausente del reporte de cobertura', function (this: QualityWorld, file: string) {
  prepare(this)
  this.changed.push(file)
})

Given('el archivo cambiado {string} ausente del reporte de mutación', function (this: QualityWorld, file: string) {
  prepare(this)
  this.changed.push(file)
})

Given('el archivo cambiado {string} con {string} % de mutación', function (this: QualityWorld, file: string, score: string) {
  prepare(this)
  if (!this.changed.includes(file)) this.changed.push(file)
  this.report.files[file] = { mutants: mutantsAt(Number(score)) }
})

Given('el archivo no cambiado {string} con {string} % de mutación', function (this: QualityWorld, file: string, score: string) {
  prepare(this)
  this.report.files[file] = { mutants: mutantsAt(Number(score)) }
})

When('se evalúa la cobertura de los archivos cambiados', function (this: QualityWorld) {
  prepare(this)
  this.failures.push(...evaluateCoverage(this.changed, this.summary, ROOT))
  this.evaluated = true
})

When('se evalúa la mutación de los archivos cambiados', function (this: QualityWorld) {
  prepare(this)
  this.failures.push(...evaluateMutation(this.changed, this.report).failures)
  this.evaluated = true
})

Then('la evaluación falla', function (this: QualityWorld) {
  assert.ok(this.evaluated, 'no se evaluó nada')
  assert.ok(this.failures.length > 0, 'se esperaba al menos un fallo')
})

Then('la evaluación pasa', function (this: QualityWorld) {
  assert.ok(this.evaluated, 'no se evaluó nada')
  assert.deepEqual(this.failures, [])
})

Then('señala {string}', function (this: QualityWorld, file: string) {
  assert.ok(
    this.failures.some((failure) => failure.startsWith(`${file}:`)),
    `no se señaló ${file}`,
  )
})

Then('no señala {string}', function (this: QualityWorld, file: string) {
  assert.ok(this.evaluated, 'no se evaluó nada')
  assert.ok(!this.failures.some((failure) => failure.includes(file)), `se señaló ${file}`)
})

interface BaselineWorld {
  exported?: { name: string; file: string }[]
  rows?: string[][]
}

const REPO = resolve(__dirname, '../..')

Given(
  'el índice de la librería {string} y la línea base {string}',
  function (this: BaselineWorld & { baselineFile?: string }, index: string, baseline: string) {
    this.exported = exportedComponents(readFileSync(resolve(REPO, index), 'utf8'))
    this.baselineFile = baseline
  },
)

When('se leen los renglones de la línea base', function (this: BaselineWorld & { baselineFile?: string }) {
  assert.ok(this.baselineFile, 'falta la línea base')
  this.rows = readFileSync(resolve(REPO, this.baselineFile), 'utf8')
    .split('\n')
    .filter((line) => /^\| \w+ \| `packages\/ui\/src\//.test(line))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
})

Then('hay un renglón por cada componente exportado', function (this: BaselineWorld) {
  assert.ok(this.exported && this.exported.length > 0, 'no hay componentes exportados')
  const exported = this.exported.map((component) => component.name).sort()
  const rows = this.rows ?? []
  const internal = rows.filter((row) => /^`packages\/ui\/src\/(components\/internal|utils)\//.test(row[1]))
  assert.deepEqual(
    rows
      .filter((row) => !internal.includes(row))
      .map((row) => row[0])
      .sort(),
    exported,
  )
})

Then('cada renglón trae cobertura, mutación y auditoría WCAG', function (this: BaselineWorld) {
  assert.ok(this.rows && this.rows.length > 0, 'no hay renglones')
  for (const row of this.rows) {
    assert.equal(row.length, 8, `${row[0]}: columnas`)
    assert.ok(row[6] !== '', `${row[0]}: mutación vacía`)
    assert.match(row[7], /^(pendiente|pasada \(\d{4}-\d{2}-\d{2}\))$/, `${row[0]}: auditoría WCAG`)
  }
})
