import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { register } from 'tsx/esm/api'
import { changedPaths } from './lib/git-changes.mjs'

register()

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { parseArgs } = await import('../packages/ui/src/utils/quality/thresholds.ts')
const { checkVueStyles, formatFinding } = await import('../packages/ui/src/utils/quality/vueStyles.ts')

let base
try {
  ;({ base } = parseArgs(process.argv.slice(2), 'HEAD'))
} catch (error) {
  console.error(error.message)
  process.exit(2)
}

let files
try {
  files = changedPaths(root, base, ['*.vue'])
} catch (error) {
  console.error(`no se pudo resolver la base "${base}": ${error.message}`)
  process.exit(2)
}

if (files.length === 0) {
  console.warn(`Sin archivos .vue nuevos o modificados respecto a ${base}: nada que revisar.`)
  process.exit(0)
}

const findings = files.flatMap((file) => checkVueStyles(readFileSync(resolve(root, file), 'utf8')).map((finding) => formatFinding(file, finding)))
if (findings.length > 0) {
  console.error(`Estilos quemados en .vue (${findings.length}):`)
  for (const line of findings) console.error(`  ${line}`)
  process.exit(1)
}
console.log(`Estilos en ${files.length} archivos .vue sin colores, radios ni sombras quemados.`)
