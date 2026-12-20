import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { register } from 'tsx/esm/api'
import { changedPaths } from './lib/git-changes.mjs'

register()

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { buildStrykerConfig, COVERAGE_MIN, evaluateCoverage, evaluateMutation, MUTATION_MIN, parseArgs, selectChangedFiles } =
  await import('../packages/ui/src/utils/quality/thresholds.ts')

const fail = (lines) => {
  for (const line of lines) console.error(line)
  process.exit(1)
}

const args = process.argv.slice(2)
const withMutation = args.includes('--mutation')

let base
try {
  ;({ base } = parseArgs(args.filter((arg) => arg !== '--mutation')))
} catch (error) {
  console.error(error.message)
  process.exit(2)
}

let files
try {
  files = selectChangedFiles(changedPaths(root, base))
} catch (error) {
  console.error(`no se pudo resolver la base "${base}": ${error.message}`)
  process.exit(2)
}

const summaryPath = resolve(root, 'packages/ui/coverage/coverage-summary.json')
rmSync(summaryPath, { force: true })
const tests = spawnSync('npm', ['run', 'test:coverage', '-w', '@miguelalrendon/ui'], { cwd: root, stdio: 'inherit' })
if (tests.status !== 0) fail(['Las pruebas fallaron.'])

if (files.length === 0) {
  console.warn(`Sin archivos de packages/ui/src cambiados respecto a ${base}: pruebas en verde, nada que evaluar.`)
  process.exit(0)
}

console.log(`Archivos evaluados contra ${base}:\n${files.map((file) => `  ${file}`).join('\n')}`)

if (!existsSync(summaryPath)) fail(['No se genero packages/ui/coverage/coverage-summary.json.'])

const coverageFailures = evaluateCoverage(files, JSON.parse(readFileSync(summaryPath, 'utf8')), root)
if (coverageFailures.length > 0) fail([`Cobertura bajo el umbral de ${COVERAGE_MIN} %:`, ...coverageFailures.map((line) => `  ${line}`)])
console.log(`Cobertura: todos los archivos cambiados cumplen ${COVERAGE_MIN} %.`)

if (!withMutation) process.exit(0)

const configPath = resolve(root, 'reports/stryker-changed.json')
const reportPath = resolve(root, 'reports/mutation/mutation.json')
mkdirSync(dirname(configPath), { recursive: true })
rmSync(reportPath, { force: true })
const baseConfig = JSON.parse(readFileSync(resolve(root, 'stryker-config.json'), 'utf8'))
writeFileSync(configPath, `${JSON.stringify(buildStrykerConfig(baseConfig, files), null, 2)}\n`)

const stryker = spawnSync('npx', ['stryker', 'run', 'reports/stryker-changed.json'], { cwd: root, stdio: 'inherit' })
if (stryker.status !== 0) fail(['Stryker termino con error: no se evalua la mutacion.'])
if (!existsSync(reportPath)) fail(['Stryker no genero reports/mutation/mutation.json.'])

const { failures, scores } = evaluateMutation(files, JSON.parse(readFileSync(reportPath, 'utf8')))
for (const [file, score] of Object.entries(scores)) console.log(`  ${file}: ${score === null ? 'sin mutantes validos' : `${score.toFixed(2)} %`}`)
if (failures.length > 0) fail([`Mutacion bajo el umbral de ${MUTATION_MIN} %:`, ...failures.map((line) => `  ${line}`)])
console.log(`Mutacion: todos los archivos cambiados cumplen ${MUTATION_MIN} %.`)
