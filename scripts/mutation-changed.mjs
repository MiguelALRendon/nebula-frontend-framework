import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { register } from 'tsx/esm/api'
import { changedPaths } from './lib/git-changes.mjs'

register()

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { buildStrykerConfig, evaluateMutation, selectChangedFiles } = await import('../packages/ui/src/utils/quality/thresholds.ts')
const { mutationOutcome, parseMutationArgs, planMutation } = await import('../packages/ui/src/utils/quality/mutationChanged.ts')

let args
try {
  args = parseMutationArgs(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exit(2)
}

let files
try {
  files = args.files ?? selectChangedFiles(changedPaths(root, args.base))
} catch (error) {
  console.error(`no se pudo resolver la base "${args.base}": ${error.message}`)
  process.exit(2)
}

const plan = planMutation(files, args.base)
if (!plan.run) {
  console.warn(plan.message)
  process.exit(0)
}
console.log(plan.message)

const configPath = resolve(root, 'reports/stryker-changed.json')
const reportPath = resolve(root, 'reports/mutation/mutation.json')
mkdirSync(dirname(configPath), { recursive: true })
rmSync(reportPath, { force: true })
const baseConfig = JSON.parse(readFileSync(resolve(root, 'stryker-config.json'), 'utf8'))
writeFileSync(configPath, `${JSON.stringify(buildStrykerConfig(baseConfig, plan.mutate), null, 2)}\n`)

const stryker = spawnSync('npx', ['stryker', 'run', 'reports/stryker-changed.json'], { cwd: root, stdio: 'inherit' })
if (stryker.status !== 0) {
  console.error('Stryker termino con error: no se evalua la mutacion.')
  process.exit(1)
}
if (!existsSync(reportPath)) {
  console.error('Stryker no genero reports/mutation/mutation.json.')
  process.exit(1)
}

const outcome = mutationOutcome(evaluateMutation(plan.mutate, JSON.parse(readFileSync(reportPath, 'utf8'))))
for (const line of outcome.lines) (outcome.ok ? console.log : console.error)(line)
process.exit(outcome.ok ? 0 : 1)
