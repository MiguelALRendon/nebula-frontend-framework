import { MUTATION_MIN, type MutationEvaluation } from './thresholds'

export interface MutationArgs { base: string; files: string[] | null }
export interface MutationPlan { run: boolean; mutate: string[]; message: string }
export interface MutationOutcome { ok: boolean; lines: string[] }

export function parseMutationArgs(argv: string[], fallback: string = 'HEAD'): MutationArgs {
  let base = fallback
  let files: string[] | null = null
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]
    if (arg === '--base') {
      const value = argv[++index]
      if (value === undefined || value === '' || value.startsWith('--')) throw new Error('--base requiere una referencia')
      base = value
    } else if (arg.startsWith('--base=') && arg.length > '--base='.length) {
      base = arg.slice('--base='.length)
    } else if (arg.startsWith('--files=')) {
      files = arg.slice('--files='.length).split(',').map((file) => file.trim()).filter((file) => file !== '')
    } else {
      throw new Error(`argumento desconocido: ${arg}`)
    }
  }
  return { base, files }
}

export function planMutation(files: string[], base: string): MutationPlan {
  if (files.length === 0) return { run: false, mutate: [], message: `Sin archivos de packages/ui/src cambiados respecto a ${base}: nada que mutar.` }
  return { run: true, mutate: [...files], message: `Mutacion sobre ${files.length} archivo(s) cambiados respecto a ${base}:\n${files.map((file) => `  ${file}`).join('\n')}` }
}

export function mutationOutcome(evaluation: MutationEvaluation, min: number = MUTATION_MIN): MutationOutcome {
  const lines = Object.entries(evaluation.scores).map(([file, score]) => `  ${file}: ${score === null ? 'sin mutantes validos' : `${score.toFixed(2)} %`}`)
  if (evaluation.failures.length === 0) return { ok: true, lines: [...lines, `Mutacion: todos los archivos cambiados cumplen ${min} %.`] }
  return { ok: false, lines: [...lines, `Mutacion bajo el umbral de ${min} %:`, ...evaluation.failures.map((failure) => `  ${failure}`)] }
}
