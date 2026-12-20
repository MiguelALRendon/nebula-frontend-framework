import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { coverageOf, exportedComponents, renderBaseline, wcagStatus, type BaselineRow } from '../src/utils/quality/baseline'
import type { CoverageSummary } from '../src/utils/quality/thresholds'

const metrics = (pct: unknown) => ({ lines: { pct }, branches: { pct }, functions: { pct }, statements: { pct } })

describe('exportedComponents', () => {
  it('sin exportaciones devuelve una lista vacia', () => {
    expect(exportedComponents("export { notify } from './stores/toasts'\n")).toEqual([])
  })

  it('ignora los .vue que no son componentes ni graficas y las exportaciones no default', () => {
    const source = "export { default as X } from './views/X.vue'\nexport { Y } from './components/Y.vue'\nexport { default as Z } from './components/Z.ts'\n"
    expect(exportedComponents(source)).toEqual([])
  })

  it('lee componentes y graficas con comillas simples o dobles', () => {
    const source =
      'export { default as NebulaButton } from \'./components/NebulaButton.vue\'\nexport { default as NebulaBarChart } from "./charts/NebulaBarChart.vue"\n'
    expect(exportedComponents(source)).toEqual([
      { name: 'NebulaButton', file: 'packages/ui/src/components/NebulaButton.vue' },
      { name: 'NebulaBarChart', file: 'packages/ui/src/charts/NebulaBarChart.vue' },
    ])
  })

  it('tolera espacios multiples, saltos de linea y ausencia de espacios', () => {
    const source =
      "export  {  default   as   NA  }  from  './components/NA.vue'\nexport{default as NB}from'./charts/NB.vue'\nexport {\n default as NC\n} from './components/NC.vue'\n"
    expect(exportedComponents(source).map((component) => component.name)).toEqual(['NA', 'NB', 'NC'])
  })

  it('el index real exporta tantos componentes como lineas "export { default as"', () => {
    const source = readFileSync(resolve(__dirname, '../src/index.ts'), 'utf8')
    expect(exportedComponents(source)).toHaveLength(source.split('\n').filter((line) => line.includes('export { default as')).length)
  })
})

describe('coverageOf', () => {
  it('un archivo ausente da null en cada metrica', () => {
    expect(coverageOf('a.vue', {}, '/r')).toEqual({ lines: null, branches: null, functions: null, statements: null })
  })

  it.each([['Unknown'], [Number.NaN], [undefined], ['9']])('un porcentaje ilegible %j da null', (pct) => {
    const summary = { '/r/a.vue': metrics(pct) } as CoverageSummary
    expect(coverageOf('a.vue', summary, '/r')).toEqual({ lines: null, branches: null, functions: null, statements: null })
  })

  it('un porcentaje cero se conserva como 0 y no como null', () => {
    const summary = { '/r/a.vue': metrics(0) } as CoverageSummary
    expect(coverageOf('a.vue', summary, '/r')).toEqual({ lines: 0, branches: 0, functions: 0, statements: 0 })
  })

  it('una entrada sin alguna metrica da null en esa metrica', () => {
    const summary = { '/r/a.vue': { lines: { pct: 7 } } } as CoverageSummary
    expect(coverageOf('a.vue', summary, '/r')).toEqual({ lines: 7, branches: null, functions: null, statements: null })
  })

  it('lee cada metrica por separado', () => {
    const summary = { '/r/a.vue': { lines: { pct: 1 }, branches: { pct: 2 }, functions: { pct: 3 }, statements: { pct: 4 } } } as CoverageSummary
    expect(coverageOf('a.vue', summary, '/r')).toEqual({ lines: 1, branches: 2, functions: 3, statements: 4 })
  })
})

describe('renderBaseline', () => {
  const row = (name: string, coverage: number | null, mutation: number | null, wcag = 'pendiente'): BaselineRow => ({
    name,
    file: `packages/ui/src/components/${name}.vue`,
    coverage: { lines: coverage, branches: coverage, functions: coverage, statements: coverage },
    mutation,
    wcag,
  })

  it('sin filas conserva el encabezado y la tabla vacia', () => {
    const text = renderBaseline([], '2026-12-05')
    expect(text).toContain('last_verified: 2026-12-05')
    expect(text.split('\n').filter((line) => line.startsWith('| ')).length).toBe(1)
  })

  it('una fila por componente con dos decimales', () => {
    const lines = renderBaseline([row('NA', 13.333, 16.9), row('NB', 100, 0)], '2026-12-05').split('\n')
    expect(lines).toContain('| NA | `packages/ui/src/components/NA.vue` | 13.33 % | 13.33 % | 13.33 % | 13.33 % | 16.90 % | pendiente |')
    expect(lines).toContain('| NB | `packages/ui/src/components/NB.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 0.00 % | pendiente |')
  })

  it('los datos ausentes se declaran en lugar de mostrar cero', () => {
    const lines = renderBaseline([row('NC', null, null)], '2026-12-05').split('\n')
    expect(lines).toContain('| NC | `packages/ui/src/components/NC.vue` | sin dato | sin dato | sin dato | sin dato | sin mutantes validos | pendiente |')
  })

  it('produce exactamente el documento esperado', () => {
    expect(renderBaseline([row('NA', 50, 25)], '2026-12-05')).toBe(
      [
        '---',
        'id: ref-baseline-calidad',
        'title: Linea base de calidad de los componentes',
        'type: reference',
        'status: current',
        'source: code',
        'last_verified: 2026-12-05',
        'symbols: [scripts/baseline-report.mjs, stryker-config.json, vitest.config.ts]',
        'related: [adr-0012]',
        '---',
        '',
        '# Linea base de calidad de los componentes',
        '',
        'Generada por `npm run baseline -w @miguelalrendon/ui` el 2026-12-05. Umbral exigido al cierre de la epica: 80 % de cobertura y 60 % de mutacion (AC-056.3).',
        '',
        '| Componente | Archivo | lines | branches | functions | statements | Mutacion | Auditoria WCAG 2.2 AA |',
        '|---|---|---|---|---|---|---|---|',
        '| NA | `packages/ui/src/components/NA.vue` | 50.00 % | 50.00 % | 50.00 % | 50.00 % | 25.00 % | pendiente |',
        '',
      ].join('\n'),
    )
  })

  it('termina en salto de linea y el separador tiene una columna por celda', () => {
    const text = renderBaseline([row('ND', 1, 1)], '2026-12-05')
    const [head, separator] = text.split('\n').filter((line) => line.startsWith('|'))
    expect(text.endsWith('\n')).toBe(true)
    expect(separator.split('|').length).toBe(head.split('|').length)
  })
})

describe('wcagStatus', () => {
  it('sin registro es pendiente', () => {
    expect(wcagStatus(undefined)).toBe('pendiente')
  })

  it('registro sin la linea es pendiente', () => {
    expect(wcagStatus('# Registro\n\nVeredicto: pendiente\n')).toBe('pendiente')
  })

  it('una linea pendiente se lee como pendiente', () => {
    expect(wcagStatus('x\nAuditoria WCAG 2.2 AA: pendiente\ny')).toBe('pendiente')
  })

  it('una linea pasada conserva la fecha', () => {
    expect(wcagStatus('Auditoria WCAG 2.2 AA: pasada (2026-12-05)')).toBe('pasada (2026-12-05)')
  })

  it('normaliza los espacios entre pasada y la fecha', () => {
    expect(wcagStatus('Auditoria WCAG 2.2 AA:   pasada   (2026-12-05)  ')).toBe('pasada (2026-12-05)')
  })

  it('una pasada sin fecha valida no cuenta como pasada', () => {
    expect(wcagStatus('Auditoria WCAG 2.2 AA: pasada (ayer)')).toBe('pendiente')
    expect(wcagStatus('Auditoria WCAG 2.2 AA: pasada')).toBe('pendiente')
  })

  it('la linea debe ocupar la linea completa', () => {
    expect(wcagStatus('nota: Auditoria WCAG 2.2 AA: pasada (2026-12-05)')).toBe('pendiente')
    expect(wcagStatus('Auditoria WCAG 2.2 AA: pendiente extra')).toBe('pendiente')
  })

  it('usa la primera linea valida del registro', () => {
    expect(wcagStatus('Auditoria WCAG 2.2 AA: pasada (2026-01-02)\nAuditoria WCAG 2.2 AA: pendiente')).toBe('pasada (2026-01-02)')
  })
})
