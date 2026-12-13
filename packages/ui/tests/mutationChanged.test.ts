import { describe, expect, it } from 'vitest'
import { mutationOutcome, parseMutationArgs, planMutation } from '../src/utils/quality/mutationChanged'
import { evaluateMutation } from '../src/utils/quality/thresholds'

describe('parseMutationArgs', () => {
  it('por defecto compara contra HEAD y mide los cambiados', () => {
    expect(parseMutationArgs([])).toEqual({ base: 'HEAD', files: null })
  })

  it('acepta --base con valor separado o con igual', () => {
    expect(parseMutationArgs(['--base', 'origin/main']).base).toBe('origin/main')
    expect(parseMutationArgs(['--base=dev']).base).toBe('dev')
  })

  it.each([['--base'], ['--base', '--files=a'], ['--base', ''], ['--base='], ['--otro'], ['x']])('rechaza %j', (...argv) => {
    expect(() => parseMutationArgs(argv)).toThrow()
  })

  it('--files fija la lista y descarta vacíos y espacios', () => {
    expect(parseMutationArgs(['--files=a.ts, b.vue ,,']).files).toEqual(['a.ts', 'b.vue'])
    expect(parseMutationArgs(['--files=']).files).toEqual([])
  })
})

describe('planMutation', () => {
  it('sin archivos cambiados no corre Stryker', () => {
    const plan = planMutation([], 'HEAD')
    expect(plan.run).toBe(false)
    expect(plan.mutate).toEqual([])
    expect(plan.message).toContain('nada que mutar')
    expect(plan.message).toContain('HEAD')
  })

  it('con archivos corre y los lista', () => {
    const plan = planMutation(['packages/ui/src/a.ts', 'packages/ui/src/b.vue'], 'main')
    expect(plan.run).toBe(true)
    expect(plan.mutate).toEqual(['packages/ui/src/a.ts', 'packages/ui/src/b.vue'])
    expect(plan.message).toContain('2 archivo(s)')
    expect(plan.message).toContain('  packages/ui/src/b.vue')
  })

  it('no comparte el arreglo de entrada', () => {
    const files = ['packages/ui/src/a.ts']
    planMutation(files, 'HEAD').mutate.push('x')
    expect(files).toEqual(['packages/ui/src/a.ts'])
  })
})

describe('mutationOutcome', () => {
  const report = (statuses: Record<string, string[]>) => ({
    files: Object.fromEntries(Object.entries(statuses).map(([file, list]) => [file, { mutants: list.map((status) => ({ status })) }])),
  })

  it('un archivo con mutación alta pasa y se imprime su puntaje', () => {
    const outcome = mutationOutcome(evaluateMutation(['packages/ui/src/a.ts'], report({ 'packages/ui/src/a.ts': ['Killed', 'Killed', 'Killed', 'Survived'] })))
    expect(outcome.ok).toBe(true)
    expect(outcome.lines[0]).toBe('  packages/ui/src/a.ts: 75.00 %')
    expect(outcome.lines.at(-1)).toContain('cumplen 60 %')
  })

  it('un archivo cambiado con mutación baja hace fallar la etapa', () => {
    const outcome = mutationOutcome(
      evaluateMutation(
        ['packages/ui/src/a.ts', 'packages/ui/src/b.ts'],
        report({ 'packages/ui/src/a.ts': ['Killed', 'Killed'], 'packages/ui/src/b.ts': ['Killed', 'Survived', 'Survived', 'NoCoverage'] }),
      ),
    )
    expect(outcome.ok).toBe(false)
    expect(outcome.lines.join('\n')).toContain('packages/ui/src/b.ts: mutacion 25.00% < 60%')
    expect(outcome.lines.join('\n')).not.toContain('a.ts: mutacion')
  })

  it('un archivo ausente del reporte falla y uno sin mutantes válidos no', () => {
    const missing = mutationOutcome(evaluateMutation(['packages/ui/src/c.ts'], report({})))
    expect(missing.ok).toBe(false)
    const empty = mutationOutcome(evaluateMutation(['packages/ui/src/d.ts'], report({ 'packages/ui/src/d.ts': ['Ignored'] })))
    expect(empty.ok).toBe(true)
    expect(empty.lines[0]).toContain('sin mutantes validos')
  })

  it('el umbral exacto del 60 % pasa y 59.99 % no', () => {
    expect(mutationOutcome(evaluateMutation(['f.ts'], report({ 'f.ts': ['Killed', 'Killed', 'Killed', 'Survived', 'Survived'] }))).ok).toBe(true)
    expect(mutationOutcome(evaluateMutation(['f.ts'], report({ 'f.ts': ['Killed', 'Killed', 'Survived', 'Survived', 'Survived'] }))).ok).toBe(false)
  })

  it('respeta un umbral distinto', () => {
    const evaluation = evaluateMutation(['f.ts'], report({ 'f.ts': ['Killed', 'Survived'] }), 50)
    expect(mutationOutcome(evaluation, 50).ok).toBe(true)
    expect(mutationOutcome(evaluation, 50).lines.at(-1)).toContain('50 %')
  })
})
