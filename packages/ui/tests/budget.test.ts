import { describe, expect, it } from 'vitest'
import {
  detectHeavy,
  evaluarPresupuesto,
  heavyMarkers,
  limitFor,
  validateBudget,
  parsePerfArgs,
  selectEntries,
  splitChunks,
  type Budget,
  type ChunkInfo,
} from '../src/utils/quality/budget'

const budget = (entradas: Budget['entradas'] = {}): Budget => ({
  base: { js: 60, css: 10 },
  tope: { js: 100, css: 15 },
  entradas,
})

const chunk = (fileName: string, over: Partial<ChunkInfo> = {}): ChunkInfo => ({
  fileName,
  isEntry: false,
  imports: [],
  dynamicImports: [],
  moduleIds: [],
  ...over,
})

describe('evaluarPresupuesto', () => {
  it('falla con 61 kB de JS sobre la base de 60', () => {
    const result = evaluarPresupuesto('NButton', { js: 61, css: 1 }, budget())
    expect(result.exitCode).toBe(1)
    expect(result.failures).toEqual(['NButton: js 61 kB supera el limite de 60 kB'])
  })

  it('falla con 10.1 kB de CSS sobre la base de 10', () => {
    const result = evaluarPresupuesto('NButton', { js: 1, css: 10.1 }, budget())
    expect(result.exitCode).toBe(1)
    expect(result.failures).toEqual(['NButton: css 10.1 kB supera el limite de 10 kB'])
  })

  it('falla cuando un limite mayor que la base no trae motivo', () => {
    const result = evaluarPresupuesto('NTable', { js: 70, css: 1 }, budget({ NTable: { js: 80 } }))
    expect(result.exitCode).toBe(1)
    expect(result.failures).toEqual(['NTable: limite js 80 kB mayor que la base 60 kB sin motivo'])
  })

  it('falla cuando el motivo es solo espacios', () => {
    const result = evaluarPresupuesto('NTable', { js: 70, css: 1 }, budget({ NTable: { js: 80, motivo: '   ' } }))
    expect(result.exitCode).toBe(1)
  })

  it('falla cuando solo el limite de CSS supera la base sin motivo', () => {
    const result = evaluarPresupuesto('NTable', { js: 1, css: 11 }, budget({ NTable: { css: 12 } }))
    expect(result.exitCode).toBe(1)
    expect(result.failures).toEqual(['NTable: limite css 12 kB mayor que la base 10 kB sin motivo'])
  })

  it('falla cuando el peso supera el limite ampliado aunque tenga motivo', () => {
    const result = evaluarPresupuesto('NTable', { js: 81, css: 1 }, budget({ NTable: { js: 80, motivo: 'tabla virtual' } }))
    expect(result.exitCode).toBe(1)
    expect(result.failures).toEqual(['NTable: js 81 kB supera el limite de 80 kB'])
  })

  it('devuelve 2 con 101 kB de JS aunque el limite de 101 traiga motivo', () => {
    const result = evaluarPresupuesto('NTable', { js: 101, css: 1 }, budget({ NTable: { js: 101, motivo: 'tabla' } }))
    expect(result.exitCode).toBe(2)
    expect(result.failures).toContain('NTable: js 101 kB supera el tope de 100 kB')
    expect(result.failures).toContain('NTable: limite js 101 kB supera el tope de 100 kB')
  })

  it('devuelve 2 con 15.1 kB de CSS', () => {
    const result = evaluarPresupuesto('NTable', { js: 1, css: 15.1 }, budget({ NTable: { css: 15.1, motivo: 'tabla' } }))
    expect(result.exitCode).toBe(2)
    expect(result.failures).toContain('NTable: css 15.1 kB supera el tope de 15 kB')
  })

  it('devuelve 2 cuando solo el limite declarado supera el tope', () => {
    const result = evaluarPresupuesto('NTable', { js: 50, css: 1 }, budget({ NTable: { js: 120, motivo: 'tabla' } }))
    expect(result.exitCode).toBe(2)
    expect(result.failures).toEqual(['NTable: limite js 120 kB supera el tope de 100 kB'])
  })

  it('prioriza el tope sobre el limite cuando ambos se superan', () => {
    const result = evaluarPresupuesto('NTable', { js: 101, css: 1 }, budget())
    expect(result.exitCode).toBe(2)
    expect(result.failures).toContain('NTable: js 101 kB supera el limite de 60 kB')
  })

  it('acepta 100 kB de JS con limite 100 y motivo', () => {
    const result = evaluarPresupuesto('NTable', { js: 100, css: 15 }, budget({ NTable: { js: 100, css: 15, motivo: 'tabla' } }))
    expect(result).toEqual({ exitCode: 0, failures: [], limit: { js: 100, css: 15 } })
  })

  it('evalua un presupuesto sin la seccion de entradas', () => {
    const sinEntradas: Budget = { base: { js: 60, css: 10 }, tope: { js: 100, css: 15 } }
    expect(evaluarPresupuesto('NButton', { js: 61, css: 1 }, sinEntradas).exitCode).toBe(1)
  })

  it('acepta CSS en 10 kB exactos', () => {
    expect(evaluarPresupuesto('NButton', { js: 1, css: 10 }, budget()).exitCode).toBe(0)
  })

  it('acepta 60 kB de JS exactos y 10 de CSS', () => {
    const result = evaluarPresupuesto('NButton', { js: 60, css: 10 }, budget())
    expect(result).toEqual({ exitCode: 0, failures: [], limit: { js: 60, css: 10 } })
  })
})

describe('limitFor', () => {
  it('usa la base cuando la entrada no esta declarada', () => {
    expect(limitFor('NButton', budget())).toEqual({ js: 60, css: 10 })
  })

  it('combina el limite declarado con la base de la otra dimension', () => {
    expect(limitFor('NTable', budget({ NTable: { js: 80 } }))).toEqual({ js: 80, css: 10 })
  })

  it('tolera un presupuesto sin entradas', () => {
    expect(limitFor('NButton', { base: { js: 60, css: 10 }, tope: { js: 100, css: 15 } })).toEqual({ js: 60, css: 10 })
  })
})

describe('heavyMarkers', () => {
  it('agrega la barra final solo cuando falta', () => {
    expect(heavyMarkers(['pdfjs-dist', '@tiptap/'])).toEqual(['node_modules/pdfjs-dist/', 'node_modules/@tiptap/'])
  })
})

describe('detectHeavy', () => {
  const markers = heavyMarkers(['pdfjs-dist', '@tiptap/', '@vue-flow/', 'frappe-gantt'])

  it('devuelve vacio para una lista vacia de modulos', () => {
    expect(detectHeavy([], markers)).toEqual([])
  })

  it('detecta pdfjs-dist importado de forma estatica', () => {
    expect(detectHeavy(['/repo/node_modules/pdfjs-dist/build/pdf.mjs'], markers)).toEqual(['/repo/node_modules/pdfjs-dist/build/pdf.mjs'])
  })

  it('detecta rutas de Windows con separadores invertidos', () => {
    expect(detectHeavy(['C:\\repo\\node_modules\\frappe-gantt\\index.js'], markers)).toEqual(['C:/repo/node_modules/frappe-gantt/index.js'])
  })

  it('detecta un paquete con alcance', () => {
    expect(detectHeavy(['/r/node_modules/@tiptap/core/index.js', '/r/node_modules/@vue-flow/core/index.js'], markers)).toHaveLength(2)
  })

  it('no confunde un paquete con nombre parecido', () => {
    expect(detectHeavy(['/r/node_modules/frappe-gantt-extra/index.js', '/r/src/pdfjs-dist.ts'], markers)).toEqual([])
  })

  it('no marca modulos propios que no estan en node_modules', () => {
    expect(detectHeavy(['/repo/src/components/NButton.vue'], markers)).toEqual([])
  })

  it('acepta un marcador crudo para la fixture', () => {
    expect(detectHeavy(['/repo/e2e/fixtures/heavy/heavy-lib.ts'], ['e2e/fixtures/heavy/heavy-lib'])).toEqual([
      '/repo/e2e/fixtures/heavy/heavy-lib.ts',
    ])
  })

  it('elimina duplicados y ordena', () => {
    const ids = ['/n/node_modules/pdfjs-dist/b.js', '/n/node_modules/pdfjs-dist/a.js', '/n/node_modules/pdfjs-dist/b.js']
    expect(detectHeavy(ids, markers)).toEqual(['/n/node_modules/pdfjs-dist/a.js', '/n/node_modules/pdfjs-dist/b.js'])
  })
})

describe('splitChunks', () => {
  it('trata como diferido el chunk alcanzado solo por import dinamico', () => {
    const entry = chunk('entry.js', { isEntry: true, dynamicImports: ['lazy.js'] })
    const lazy = chunk('lazy.js')
    const split = splitChunks([entry, lazy])
    expect(split.initial.map((item) => item.fileName)).toEqual(['entry.js'])
    expect(split.deferred.map((item) => item.fileName)).toEqual(['lazy.js'])
  })

  it('sigue los imports estaticos de forma transitiva', () => {
    const entry = chunk('entry.js', { isEntry: true, imports: ['a.js'] })
    const a = chunk('a.js', { imports: ['b.js'] })
    const b = chunk('b.js')
    expect(splitChunks([entry, a, b]).initial.map((item) => item.fileName)).toEqual(['entry.js', 'a.js', 'b.js'])
  })

  it('tolera ciclos y referencias a chunks ausentes', () => {
    const entry = chunk('entry.js', { isEntry: true, imports: ['a.js', 'fuera.js'] })
    const a = chunk('a.js', { imports: ['entry.js'] })
    expect(splitChunks([entry, a]).initial).toHaveLength(2)
  })

  it('sin chunks de entrada no hay chunks iniciales', () => {
    const split = splitChunks([chunk('a.js')])
    expect(split.initial).toEqual([])
    expect(split.deferred).toHaveLength(1)
  })
})

describe('parsePerfArgs', () => {
  it('sin argumentos devuelve listas vacias', () => {
    expect(parsePerfArgs([])).toEqual({ names: [], heavy: [] })
  })

  it('rechaza un flag desconocido', () => {
    expect(() => parsePerfArgs(['--foo'])).toThrow('argumento desconocido: --foo')
  })

  it('rechaza --heavy sin valor', () => {
    expect(() => parsePerfArgs(['--heavy'])).toThrow('--heavy requiere un valor')
  })

  it('rechaza --entries seguido de otro flag', () => {
    expect(() => parsePerfArgs(['--entries', '--heavy', 'x'])).toThrow('--entries requiere un valor')
  })

  it('rechaza --budget= vacio', () => {
    expect(() => parsePerfArgs(['--budget='])).toThrow('--budget requiere un valor')
  })

  it('acepta nombres, --heavy repetido y las formas con igual', () => {
    expect(parsePerfArgs(['NButton', '--heavy', 'a', '--heavy=b', '--entries=e.json', '--budget', 'b.json', 'NCard'])).toEqual({
      names: ['NButton', 'NCard'],
      heavy: ['a', 'b'],
      entries: 'e.json',
      budget: 'b.json',
    })
  })
})

describe('selectEntries', () => {
  const all = { NButton: 'a.vue', NCard: 'b.vue' }

  it('rechaza un nombre desconocido y lo nombra', () => {
    expect(() => selectEntries(all, ['NButton', 'NFoo'])).toThrow('entrada desconocida: NFoo')
  })

  it('lista todos los nombres desconocidos separados por coma', () => {
    expect(() => selectEntries(all, ['NFoo', 'NBar'])).toThrow('entrada desconocida: NFoo, NBar')
  })

  it('no trata propiedades heredadas como entradas', () => {
    expect(() => selectEntries(all, ['toString'])).toThrow('entrada desconocida: toString')
  })

  it('sin nombres devuelve todas', () => {
    expect(selectEntries(all, [])).toEqual(all)
  })

  it('con nombres devuelve solo esas', () => {
    expect(selectEntries(all, ['NCard'])).toEqual({ NCard: 'b.vue' })
  })
})

describe('validateBudget', () => {
  const valid = { base: { js: 60, css: 10 }, tope: { js: 100, css: 15 } }
  const KNOWN = ['NButton', 'NTable']

  it('rechaza algo que no es un objeto', () => {
    expect(() => validateBudget(null, KNOWN)).toThrow('perf-budget: debe ser un objeto')
    expect(() => validateBudget([], KNOWN)).toThrow('perf-budget: debe ser un objeto')
  })

  it('rechaza un presupuesto sin base', () => {
    expect(() => validateBudget({ tope: valid.tope }, KNOWN)).toThrow('perf-budget: falta base')
  })

  it('rechaza un presupuesto sin tope', () => {
    expect(() => validateBudget({ base: valid.base }, KNOWN)).toThrow('perf-budget: falta tope')
  })

  it.each([
    ['texto', '60'],
    ['nulo', null],
    ['negativo', -1],
    ['NaN', Number.NaN],
    ['infinito', Infinity],
  ])('rechaza un js de la base %s', (_name, value) => {
    expect(() => validateBudget({ ...valid, base: { js: value, css: 10 } }, KNOWN)).toThrow('base.js debe ser un numero finito')
  })

  it('rechaza un css del tope ausente', () => {
    expect(() => validateBudget({ ...valid, tope: { js: 100 } }, KNOWN)).toThrow('tope.css debe ser un numero finito')
  })

  it('rechaza una base mayor que el tope', () => {
    expect(() => validateBudget({ base: { js: 101, css: 10 }, tope: valid.tope }, KNOWN)).toThrow('base.js no puede superar tope.js')
    expect(() => validateBudget({ base: { js: 60, css: 16 }, tope: valid.tope }, KNOWN)).toThrow('base.css no puede superar tope.css')
  })

  it('rechaza entradas que no son un objeto', () => {
    expect(() => validateBudget({ ...valid, entradas: [] }, KNOWN)).toThrow('entradas debe ser un objeto')
  })

  it('rechaza una entrada que no es un objeto', () => {
    expect(() => validateBudget({ ...valid, entradas: { NTable: 5 } }, KNOWN)).toThrow('entradas.NTable debe ser un objeto')
  })

  it('rechaza un limite de entrada no numerico', () => {
    expect(() => validateBudget({ ...valid, entradas: { NTable: { css: 'x' } } }, KNOWN)).toThrow('entradas.NTable.css debe ser un numero finito')
  })

  it('rechaza una entrada que no existe en perf-entries.json', () => {
    expect(() => validateBudget({ ...valid, entradas: { NFantasma: { js: 70, motivo: 'x' } } }, KNOWN)).toThrow(
      'entradas.NFantasma no existe en perf-entries.json',
    )
  })

  it('rechaza un motivo que no es texto', () => {
    expect(() => validateBudget({ ...valid, entradas: { NTable: { js: 70, motivo: 3 } } }, KNOWN)).toThrow('entradas.NTable.motivo debe ser texto')
  })

  it('acepta cero como peso y limite', () => {
    expect(validateBudget({ base: { js: 0, css: 0 }, tope: { js: 0, css: 0 } }, KNOWN).entradas).toEqual({})
  })

  it('devuelve el presupuesto con sus entradas', () => {
    const entradas = { NTable: { js: 80, motivo: 'tabla' } }
    expect(validateBudget({ ...valid, entradas }, KNOWN)).toEqual({ ...valid, entradas })
  })
})
