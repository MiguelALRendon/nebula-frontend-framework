import { describe, expect, it } from 'vitest'
import {
  buildStrykerConfig,
  COVERAGE_METRICS,
  evaluateCoverage,
  evaluateMutation,
  isTrackedSource,
  mutationScore,
  parseArgs,
  parseLines,
  selectChangedFiles,
  type CoverageSummary,
  type MutationReport,
} from '../src/utils/quality/thresholds'

const ROOT = '/repo'
const FILE = 'packages/ui/src/components/NebulaButton.vue'

const entry = (overrides: Record<string, unknown> = {}) =>
  Object.fromEntries(COVERAGE_METRICS.map((metric) => [metric, { pct: metric in overrides ? overrides[metric] : 100 }]))
const summaryOf = (files: Record<string, Record<string, unknown>>): CoverageSummary =>
  Object.fromEntries(Object.entries(files).map(([path, overrides]) => [`${ROOT}/${path}`, entry(overrides)])) as CoverageSummary
const statuses = (counts: Record<string, number>) => Object.entries(counts).flatMap(([status, count]) => Array<string>(count).fill(status))
const reportOf = (files: Record<string, Record<string, number>>): MutationReport => ({
  files: Object.fromEntries(Object.entries(files).map(([path, counts]) => [path, { mutants: statuses(counts).map((status) => ({ status })) }])),
})

describe('isTrackedSource', () => {
  it.each([
    ['una historia', 'packages/ui/src/components/NebulaButton.story.vue'],
    ['una declaracion de tipos', 'packages/ui/src/env.d.ts'],
    ['el punto de entrada', 'packages/ui/src/index.ts'],
    ['una entrada de subruta', 'packages/ui/src/entries/document-viewer.ts'],
    ['una prueba', 'packages/ui/tests/NebulaButton.test.ts'],
    ['un archivo de otro paquete', 'packages/tokens/src/index.ts'],
    ['una hoja de estilos de la libreria', 'packages/ui/src/style.css'],
    ['un prefijo parecido', 'packages/ui/srcx/a.ts'],
    ['un archivo suelto', 'README.md'],
  ])('excluye %s', (_nombre, path) => {
    expect(isTrackedSource(path)).toBe(false)
  })

  it.each([
    'packages/ui/src/utils/index.ts',
    'packages/ui/src/charts/NebulaBarChart.vue',
    './packages/ui/src/stores/theme.ts',
    'packages\\ui\\src\\components\\NebulaButton.vue',
  ])('incluye %s', (path) => {
    expect(isTrackedSource(path)).toBe(true)
  })
})

describe('parseLines y selectChangedFiles', () => {
  it('ignora lineas vacias, espacios y retornos de carro', () => {
    expect(parseLines(`a.ts\r\n\r\n  b.ts  \n\n`)).toEqual(['a.ts', 'b.ts'])
  })

  it('separa lineas terminadas solo en salto de linea', () => {
    expect(parseLines('a.ts\nb.ts')).toEqual(['a.ts', 'b.ts'])
  })

  it('una salida vacia no produce lineas', () => {
    expect(parseLines('')).toEqual([])
  })

  it('solo quita el ./ inicial y no uno intermedio', () => {
    expect(selectChangedFiles(['packages/ui/src/a./b.ts'], [])).toEqual(['packages/ui/src/a./b.ts'])
  })

  it('sin archivos cambiados devuelve una lista vacia', () => {
    expect(selectChangedFiles([], [])).toEqual([])
  })

  it('deja solo codigo rastreable, sin duplicados y ordenado', () => {
    const tracked = ['packages/ui/src/utils/b.ts', 'packages/ui/src/components/A.vue']
    const result = selectChangedFiles(
      [...tracked, 'packages/ui/src/components/A.story.vue', 'docs/x.md'],
      ['packages/ui/src/utils/b.ts', 'packages/ui/src/index.ts'],
    )
    expect(result).toEqual(['packages/ui/src/components/A.vue', 'packages/ui/src/utils/b.ts'])
  })
})

describe('evaluateCoverage', () => {
  it('una lista vacia pasa aunque el reporte este vacio', () => {
    expect(evaluateCoverage([], {}, ROOT)).toEqual([])
  })

  it('un archivo ausente del reporte falla y lo nombra', () => {
    expect(evaluateCoverage([FILE], summaryOf({ 'packages/ui/src/otro.ts': {} }), ROOT)).toEqual([`${FILE}: ausente del reporte de cobertura`])
  })

  it('una ruta con la misma cola pero otra raiz no cuenta como presente', () => {
    const summary = { [`/otra${ROOT}/${FILE}`]: entry() } as CoverageSummary
    expect(evaluateCoverage([FILE], summary, ROOT)).toEqual([`${FILE}: ausente del reporte de cobertura`])
  })

  it.each(COVERAGE_METRICS)('79.99 en %s falla y nombra la metrica', (metric) => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { [metric]: 79.99 } }), ROOT)).toEqual([`${FILE}: ${metric} 79.99% < 80%`])
  })

  it.each(COVERAGE_METRICS)('exactamente 80 en %s pasa', (metric) => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { [metric]: 80 } }), ROOT)).toEqual([])
  })

  it('75 % en un archivo cambiado falla', () => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { lines: 75 } }), ROOT)).toEqual([`${FILE}: lines 75% < 80%`])
  })

  it('un archivo no cambiado con 13 % no se evalua', () => {
    const summary = summaryOf({ [FILE]: {}, 'packages/ui/src/components/NOld.vue': { lines: 13, branches: 13, functions: 13, statements: 13 } })
    expect(evaluateCoverage([FILE], summary, ROOT)).toEqual([])
  })

  it('reporta cada metrica baja de cada archivo', () => {
    const second = 'packages/ui/src/utils/x.ts'
    const summary = summaryOf({ [FILE]: { lines: 10, branches: 20 }, [second]: { functions: 30 } })
    expect(evaluateCoverage([FILE, second], summary, ROOT)).toEqual([
      `${FILE}: lines 10% < 80%`,
      `${FILE}: branches 20% < 80%`,
      `${second}: functions 30% < 80%`,
    ])
  })

  it.each([['Unknown'], [Number.NaN], [undefined], [null], ['90']])('un porcentaje ilegible %j falla en lugar de pasar', (pct) => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { lines: pct } }), ROOT)).toEqual([`${FILE}: lines ilegible en el reporte de cobertura`])
  })

  it('una metrica ausente de la entrada falla', () => {
    const summary = { [`${ROOT}/${FILE}`]: { lines: { pct: 100 } } } as CoverageSummary
    expect(evaluateCoverage([FILE], summary, ROOT)).toEqual([
      `${FILE}: branches ilegible en el reporte de cobertura`,
      `${FILE}: functions ilegible en el reporte de cobertura`,
      `${FILE}: statements ilegible en el reporte de cobertura`,
    ])
  })

  it('acepta rutas con barras invertidas y raiz con barra final', () => {
    const summary = { [`C:\\repo\\${FILE.replace(/\//g, '\\')}`]: entry() } as CoverageSummary
    expect(evaluateCoverage([FILE], summary, 'C:\\repo\\')).toEqual([])
  })

  it('con otro minimo exigido lo respeta', () => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { lines: 85 } }), ROOT, 90)).toEqual([`${FILE}: lines 85% < 90%`])
  })

  it('80 en todas las metricas cumple', () => {
    expect(evaluateCoverage([FILE], summaryOf({ [FILE]: { lines: 80, branches: 80, functions: 80, statements: 80 } }), ROOT)).toEqual([])
  })
})

describe('mutationScore', () => {
  it('sin mutantes no hay puntaje', () => {
    expect(mutationScore([])).toBeNull()
  })

  it('con solo mutantes ignorados o con error no hay puntaje', () => {
    expect(mutationScore(statuses({ Ignored: 3, CompileError: 2, RuntimeError: 1, Pending: 1 }))).toBeNull()
  })

  it('Ignored y errores no cuentan en el denominador', () => {
    expect(mutationScore(statuses({ Killed: 1, Survived: 1, Ignored: 10, CompileError: 10, RuntimeError: 10 }))).toBe(50)
  })

  it('NoCoverage cuenta como no detectado', () => {
    expect(mutationScore(statuses({ Killed: 1, NoCoverage: 1 }))).toBe(50)
  })

  it('Timeout cuenta como detectado', () => {
    expect(mutationScore(statuses({ Timeout: 1, Survived: 1 }))).toBe(50)
  })

  it('todos sobrevivientes dan 0', () => {
    expect(mutationScore(statuses({ Survived: 4 }))).toBe(0)
  })

  it('todos detectados dan 100', () => {
    expect(mutationScore(statuses({ Killed: 2, Timeout: 2 }))).toBe(100)
  })
})

describe('evaluateMutation', () => {
  it('59 % falla y lo nombra', () => {
    const { failures } = evaluateMutation([FILE], reportOf({ [FILE]: { Killed: 58, Timeout: 1, Survived: 41 } }))
    expect(failures).toEqual([`${FILE}: mutacion 59.00% < 60%`])
  })

  it('60 % exacto pasa', () => {
    const result = evaluateMutation([FILE], reportOf({ [FILE]: { Killed: 59, Timeout: 1, NoCoverage: 40 } }))
    expect(result).toEqual({ failures: [], scores: { [FILE]: 60 } })
  })

  it('un archivo cambiado ausente del reporte falla y lo nombra', () => {
    expect(evaluateMutation([FILE], reportOf({}))).toEqual({ failures: [`${FILE}: ausente del reporte de mutacion`], scores: { [FILE]: null } })
  })

  it('un archivo ausente falla aunque otro del reporte este bien', () => {
    const other = 'packages/ui/src/utils/x.ts'
    expect(evaluateMutation([FILE, other], reportOf({ [other]: { Killed: 1 } })).failures).toEqual([`${FILE}: ausente del reporte de mutacion`])
  })

  it('un archivo presente sin mutantes en absoluto pasa', () => {
    expect(evaluateMutation([FILE], reportOf({ [FILE]: {} }))).toEqual({ failures: [], scores: { [FILE]: null } })
  })

  it('un archivo sin mutantes validos pasa sin puntaje', () => {
    expect(evaluateMutation([FILE], reportOf({ [FILE]: { Ignored: 5 } }))).toEqual({ failures: [], scores: { [FILE]: null } })
  })

  it('una lista vacia pasa', () => {
    expect(evaluateMutation([], reportOf({ [FILE]: { Survived: 9 } }))).toEqual({ failures: [], scores: {} })
  })

  it('un archivo no cambiado con 17 % no se evalua', () => {
    const old = 'packages/ui/src/components/NOld.vue'
    const result = evaluateMutation([FILE], reportOf({ [FILE]: { Killed: 3 }, [old]: { Killed: 17, Survived: 83 } }))
    expect(result).toEqual({ failures: [], scores: { [FILE]: 100 } })
  })

  it('reconoce rutas con barras invertidas en el reporte', () => {
    const report = reportOf({ [FILE.replace(/\//g, '\\')]: { Survived: 1 } })
    expect(evaluateMutation([FILE], report).failures).toEqual([`${FILE}: mutacion 0.00% < 60%`])
  })

  it('con otro minimo exigido lo respeta', () => {
    expect(evaluateMutation([FILE], reportOf({ [FILE]: { Killed: 7, Survived: 3 } }), 80).failures).toEqual([`${FILE}: mutacion 70.00% < 80%`])
  })
})

describe('buildStrykerConfig', () => {
  const base = {
    $schema: './node_modules/x.json',
    mutate: ['packages/ui/src/**/*.ts'],
    reporters: ['clear-text', 'progress'],
    vitest: { configFile: 'packages/ui/vitest.config.ts', related: true },
    plugins: ['@stryker-mutator/vitest-runner', './tests/support/stryker-vue-macros.mjs'],
    ignorers: ['vue-macros'],
    concurrency: 4,
  }

  it('reemplaza mutate por los archivos cambiados', () => {
    expect(buildStrykerConfig(base, [FILE]).mutate).toEqual([FILE])
  })

  it('fuerza vitest.related en false y conserva configFile', () => {
    expect(buildStrykerConfig(base, [FILE]).vitest).toEqual({ configFile: 'packages/ui/vitest.config.ts', related: false })
  })

  it('anade el reporter json una sola vez', () => {
    expect(buildStrykerConfig(base, [FILE]).reporters).toEqual(['clear-text', 'progress', 'json'])
    expect(buildStrykerConfig({ ...base, reporters: ['json'] }, [FILE]).reporters).toEqual(['json'])
  })

  it('conserva plugins, ignorers y concurrencia y quita $schema', () => {
    const config = buildStrykerConfig(base, [FILE])
    expect([config.plugins, config.ignorers, config.concurrency, '$schema' in config]).toEqual([base.plugins, base.ignorers, 4, false])
  })

  it('sin reporters ni vitest en la base igual produce json y related false', () => {
    const config = buildStrykerConfig({}, [FILE])
    expect([config.reporters, config.vitest]).toEqual([['json'], { related: false }])
  })

  it('no modifica la configuracion de entrada ni comparte la lista de archivos', () => {
    const files = [FILE]
    const before = structuredClone(base)
    const config = buildStrykerConfig(base, files)
    files.push('otro')
    expect(base).toEqual(before)
    expect(config.mutate).toEqual([FILE])
  })
})

describe('parseArgs', () => {
  it('usa main por defecto', () => {
    expect(parseArgs([])).toEqual({ base: 'main' })
  })

  it('lee --base con valor separado', () => {
    expect(parseArgs(['--base', 'origin/main'])).toEqual({ base: 'origin/main' })
  })

  it('lee --base=valor', () => {
    expect(parseArgs(['--base=abc123'])).toEqual({ base: 'abc123' })
  })

  it.each([[['--base']], [['--base', '']], [['--base', '--otro']], [['--base=']]])('rechaza %j', (argv) => {
    expect(() => parseArgs(argv)).toThrow('--base')
  })

  it('rechaza un argumento desconocido y lo nombra', () => {
    expect(() => parseArgs(['--rapido'])).toThrow('argumento desconocido: --rapido')
  })
})
