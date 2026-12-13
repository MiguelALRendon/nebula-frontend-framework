import { BASE_FLAG, parseFlags, rejectPositionals } from './flags'
import { MUTATION_MIN, type MutationEvaluation } from './thresholds'

export interface MutationArgs {
  base: string
  files: string[] | null
}
export interface MutationPlan {
  run: boolean
  mutate: string[]
  message: string
}
export interface MutationOutcome {
  ok: boolean
  lines: string[]
}

export function parseMutationArgs(argv: string[], fallback: string = 'HEAD'): MutationArgs {
  const flags = rejectPositionals(
    parseFlags(argv, { '--base': BASE_FLAG, '--files': { missing: '--files requiere una lista', spaced: false, allowEmpty: true } }),
  )
  const last = (name: string): string | undefined => flags.filter((argument) => argument.flag === name).at(-1)?.value
  const files =
    last('--files')
      ?.split(',')
      .map((file) => file.trim())
      .filter((file) => file !== '') ?? null
  return { base: last('--base') ?? fallback, files }
}

export function planMutation(files: string[], base: string): MutationPlan {
  if (files.length === 0) return { run: false, mutate: [], message: `Sin archivos de packages/ui/src cambiados respecto a ${base}: nada que mutar.` }
  return {
    run: true,
    mutate: [...files],
    message: `Mutacion sobre ${files.length} archivo(s) cambiados respecto a ${base}:\n${files.map((file) => `  ${file}`).join('\n')}`,
  }
}

export function mutationOutcome(evaluation: MutationEvaluation, min: number = MUTATION_MIN): MutationOutcome {
  const lines = Object.entries(evaluation.scores).map(([file, score]) => `  ${file}: ${score === null ? 'sin mutantes validos' : `${score.toFixed(2)} %`}`)
  if (evaluation.failures.length === 0) return { ok: true, lines: [...lines, `Mutacion: todos los archivos cambiados cumplen ${min} %.`] }
  return { ok: false, lines: [...lines, `Mutacion bajo el umbral de ${min} %:`, ...evaluation.failures.map((failure) => `  ${failure}`)] }
}
