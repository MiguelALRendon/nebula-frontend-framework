import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { register } from 'tsx/esm/api'

register()

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { buildStrykerConfig, evaluateMutation } = await import('../packages/ui/src/utils/quality/thresholds.ts')
const { coverageOf, exportedComponents, renderBaseline, wcagStatus } = await import('../packages/ui/src/utils/quality/baseline.ts')

const components = exportedComponents(readFileSync(resolve(root, 'packages/ui/src/index.ts'), 'utf8'))
if (components.length === 0) {
  console.error('packages/ui/src/index.ts no exporta ningun componente .vue.')
  process.exit(1)
}

const summaryPath = resolve(root, 'packages/ui/coverage/coverage-summary.json')
rmSync(summaryPath, { force: true })
const tests = spawnSync('npm', ['run', 'test:coverage', '-w', '@miguelalrendon/ui'], { cwd: root, stdio: 'inherit' })
if (tests.status !== 0) {
  console.error('Las pruebas fallaron: no se escribe la linea base.')
  process.exit(1)
}
if (!existsSync(summaryPath)) {
  console.error('No se genero packages/ui/coverage/coverage-summary.json.')
  process.exit(1)
}

const configPath = resolve(root, 'reports/stryker-baseline.json')
const reportPath = resolve(root, 'reports/mutation/mutation.json')
mkdirSync(dirname(configPath), { recursive: true })
rmSync(reportPath, { force: true })
const files = components.map((component) => component.file)
const baseConfig = JSON.parse(readFileSync(resolve(root, 'stryker-config.json'), 'utf8'))
writeFileSync(configPath, `${JSON.stringify(buildStrykerConfig(baseConfig, files), null, 2)}\n`)
const stryker = spawnSync('npx', ['stryker', 'run', 'reports/stryker-baseline.json'], { cwd: root, stdio: 'inherit' })
if (stryker.status !== 0 || !existsSync(reportPath)) {
  console.error('Stryker no produjo el reporte de mutacion.')
  process.exit(1)
}

const registryOf = (name) => {
  const file = resolve(root, 'docs/catalog/registro-validacion', `${name}.md`)
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined
}

const summary = JSON.parse(readFileSync(summaryPath, 'utf8'))
const { scores } = evaluateMutation(files, JSON.parse(readFileSync(reportPath, 'utf8')))
const rows = components.map((component) => ({
  ...component,
  coverage: coverageOf(component.file, summary, root),
  mutation: scores[component.file],
  wcag: wcagStatus(registryOf(component.name)),
}))

const target = resolve(root, 'docs/catalog/baseline-calidad.md')
writeFileSync(target, renderBaseline(rows, new Date().toISOString().slice(0, 10)))
console.log(`Linea base escrita en docs/catalog/baseline-calidad.md (${rows.length} componentes).`)
