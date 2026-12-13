import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { register } from 'tsx/esm/api'

register()

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const uiRoot = resolve(root, 'packages/ui')
const { detectHeavy, evaluateBudget, heavyMarkers, parsePerfArgs, selectEntries, splitChunks, validateBudget } =
  await import('../packages/ui/src/utils/quality/budget.ts')
const { build } = await import('vite')

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'))
const gzipKb = (content) => gzipSync(content).length / 1000
const round = (value) => Math.round(value * 100) / 100

let args
try {
  args = parsePerfArgs(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exit(2)
}

let entries
let budget
let markers
try {
  const entriesFile = args.entries ? resolve(process.cwd(), args.entries) : resolve(uiRoot, 'perf-entries.json')
  const allEntries = await readJson(entriesFile)
  entries = selectEntries(allEntries, args.names)
  budget = validateBudget(await readJson(args.budget ? resolve(process.cwd(), args.budget) : resolve(uiRoot, 'perf-budget.json')), Object.keys(allEntries))
  markers = [...heavyMarkers(await readJson(resolve(uiRoot, 'perf-heavy.json'))), ...args.heavy]
} catch (error) {
  console.error(error.message)
  process.exit(2)
}

const wrapperSource = (path) => (path.endsWith('.vue') ? `export { default } from ${JSON.stringify(path)}\n` : `export * from ${JSON.stringify(path)}\n`)

async function measure(path) {
  const dir = await mkdtemp(join(tmpdir(), 'nebula-perf-'))
  try {
    const wrapper = join(dir, 'entry.ts')
    await writeFile(wrapper, wrapperSource(resolve(uiRoot, path)))
    const result = await build({
      root: uiRoot,
      configFile: resolve(uiRoot, 'vite.perf.config.ts'),
      logLevel: 'warn',
      build: { lib: { entry: wrapper }, write: false },
    })
    const output = (Array.isArray(result) ? result : [result]).flatMap((item) => item.output)
    const chunks = output.filter((item) => item.type === 'chunk')
    const css = output.filter((item) => item.type === 'asset' && item.fileName.endsWith('.css'))
    return { chunks, css }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

let exitCode = 0
for (const [name, path] of Object.entries(entries)) {
  const { chunks, css } = await measure(path)
  const { initial, deferred } = splitChunks(chunks)
  const js = round(initial.reduce((sum, chunk) => sum + gzipKb(chunk.code), 0))
  const cssKb = round(css.reduce((sum, asset) => sum + gzipKb(asset.source), 0))
  const evaluation = evaluateBudget(name, { js, css: cssKb }, budget)
  const heavy = detectHeavy(
    initial.flatMap((chunk) => chunk.moduleIds),
    markers,
  )
  console.log(`${name}: JS ${js} kB gzip (limite ${evaluation.limit.js}), CSS ${cssKb} kB gzip (limite ${evaluation.limit.css})`)
  for (const chunk of deferred) console.log(`  diferido ${chunk.fileName}: ${round(gzipKb(chunk.code))} kB gzip`)
  for (const failure of evaluation.failures) console.error(`  ${failure}`)
  for (const id of heavy) console.error(`  ${name}: biblioteca pesada en los chunks iniciales: ${id}`)
  let entryCode = evaluation.exitCode
  if (entryCode === 0 && heavy.length > 0) entryCode = 1
  exitCode = Math.max(exitCode, entryCode)
}
process.exit(exitCode)
