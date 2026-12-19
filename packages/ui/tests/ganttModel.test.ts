import { describe, expect, it } from 'vitest'
import { buildModel, linkCandidates, linkProblem, MAX_RANGE_DAYS, MAX_TASKS, reaches, shiftDates, toEngineTasks, type GanttItem } from '../src/utils/ganttModel'

const task = (id: string, start = '2026-12-01', end = '2026-12-03', extra: Record<string, unknown> = {}) => ({ id, name: `Tarea ${id}`, start, end, ...extra })
const ids = (model: ReturnType<typeof buildModel>) => model.items.map((item) => item.id)

describe('buildModel', () => {
  it('asigna claves internas y conserva el orden', () => {
    const model = buildModel([task('a'), task('b', '2026-12-02', '2026-12-05', { progress: 40, dependencies: ['a'] })])
    expect(model.items.map((item) => item.key)).toEqual(['t0', 't1'])
    expect(model.items[1]).toMatchObject({ id: 'b', progress: 40, dependsOn: ['a'] })
    expect(model.errors).toEqual([])
  })

  it('tolera una entrada que no es un arreglo', () => {
    for (const input of [undefined, null, 'x', 4, {}]) expect(buildModel(input)).toEqual({ items: [], errors: [] })
  })

  it.each([
    ['sin id', { ...task('a'), id: '' }],
    ['id numérico', { ...task('a'), id: 7 }],
    ['inicio no ISO', task('a', '01/12/2026')],
    ['fecha inexistente', task('a', '2026-02-31')],
    ['fin anterior al inicio', task('a', '2026-12-05', '2026-12-04')],
    ['año anterior a 1000', task('a', '0999-01-01', '0999-01-02')],
    ['duración excesiva', task('a', '2000-01-01', '2020-01-01')],
    ['sin fechas', { id: 'a', name: 'x' }],
    ['no es objeto', 'tarea'],
    ['nulo', null],
  ])('omite una tarea %s y lo reporta', (_name, entry) => {
    const model = buildModel([entry, task('ok')])
    expect(ids(model)).toEqual(['ok'])
    expect(model.errors).toEqual(['invalid-task'])
  })

  it('acepta una tarea de un día', () => {
    expect(ids(buildModel([task('a', '2026-12-01', '2026-12-01')]))).toEqual(['a'])
  })

  it('omite el id repetido y conserva el primero', () => {
    const model = buildModel([task('a'), { ...task('a'), name: 'otra' }])
    expect(model.items).toHaveLength(1)
    expect(model.items[0].name).toBe('Tarea a')
    expect(model.errors).toEqual(['invalid-task'])
  })

  it('acota el avance y sustituye lo que no es número', () => {
    const model = buildModel([
      task('a', undefined, undefined, { progress: 140 }),
      task('b', undefined, undefined, { progress: -3 }),
      task('c', undefined, undefined, { progress: Number.NaN }),
      task('d', undefined, undefined, { progress: '50' }),
    ])
    expect(model.items.map((item) => item.progress)).toEqual([100, 0, 0, 0])
  })

  it('usa un nombre vacío cuando no es texto', () => {
    expect(buildModel([{ ...task('a'), name: 12 }]).items[0].name).toBe('')
  })

  it('omite las tareas fuera del rango máximo desde la más temprana', () => {
    const model = buildModel([task('a', '2020-01-01', '2020-01-02'), task('b', '2020-01-02', '2020-01-03'), task('c', '2040-01-01', '2040-01-02')])
    expect(ids(model)).toEqual(['a', 'b'])
    expect(model.errors).toEqual(['invalid-task'])
    expect(MAX_RANGE_DAYS).toBe(3650)
  })

  it('recorta a MAX_TASKS y lo reporta', () => {
    const many = Array.from({ length: MAX_TASKS + 3 }, (_, index) => task(`t${index}`))
    const model = buildModel(many)
    expect(model.items).toHaveLength(MAX_TASKS)
    expect(model.errors).toContain('too-many-tasks')
  })

  describe('dependencias', () => {
    it('ignora las que apuntan a un id inexistente o que no son texto', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: ['zzz', 4, null, 'b'] }), task('b')])
      expect(model.items[0].dependsOn).toEqual(['b'])
      expect(model.errors).toEqual(['unknown-dependency'])
    })

    it('ignora dependencias que no son un arreglo', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: 'b' }), task('b')])
      expect(model.items[0].dependsOn).toEqual([])
      expect(model.errors).toEqual([])
    })

    it('quita las repetidas', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: ['b', 'b', 'b'] }), task('b')])
      expect(model.items[0].dependsOn).toEqual(['b'])
    })

    it('trata la dependencia de una tarea consigo misma como ciclo', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: ['a'] })])
      expect(model.items[0].dependsOn).toEqual([])
      expect(model.errors).toEqual(['dependency-cycle'])
    })

    it('rompe un ciclo A-B-A y conserva una de las dos aristas', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: ['b'] }), task('b', undefined, undefined, { dependencies: ['a'] })])
      expect(model.errors).toEqual(['dependency-cycle'])
      expect(model.items.map((item) => item.dependsOn)).toEqual([['b'], []])
    })

    it('rompe un ciclo de tres tareas', () => {
      const model = buildModel([
        task('a', undefined, undefined, { dependencies: ['b'] }),
        task('b', undefined, undefined, { dependencies: ['c'] }),
        task('c', undefined, undefined, { dependencies: ['a'] }),
      ])
      expect(model.errors).toEqual(['dependency-cycle'])
      expect(model.items.flatMap((item) => item.dependsOn)).toHaveLength(2)
    })

    it('no falla con una cadena de miles de dependencias', () => {
      const chain = Array.from({ length: MAX_TASKS }, (_, index) =>
        task(`t${index}`, undefined, undefined, { dependencies: index > 0 ? [`t${index - 1}`] : [] }),
      )
      chain[0] = task('t0', undefined, undefined, { dependencies: [`t${MAX_TASKS - 1}`] })
      const model = buildModel(chain)
      expect(model.errors).toEqual(['dependency-cycle'])
      expect(model.items.flatMap((item) => item.dependsOn)).toHaveLength(MAX_TASKS - 1)
    })

    it('admite un diamante sin reportar ciclo', () => {
      const model = buildModel([
        task('a'),
        task('b', undefined, undefined, { dependencies: ['a'] }),
        task('c', undefined, undefined, { dependencies: ['a'] }),
        task('d', undefined, undefined, { dependencies: ['b', 'c'] }),
      ])
      expect(model.errors).toEqual([])
    })

    it('soporta una lista de dependencias enorme', () => {
      const model = buildModel([task('a', undefined, undefined, { dependencies: Array.from({ length: 200_000 }, () => 'b') }), task('b')])
      expect(model.items[0].dependsOn).toEqual(['b'])
    })
  })
})

describe('toEngineTasks', () => {
  const items = buildModel([
    task('a b', undefined, undefined, { name: `<img src=x onerror="a()">&'` }),
    task('c', undefined, undefined, { dependencies: ['a b'] }),
  ]).items

  it('sustituye los ids por claves internas, también en las dependencias', () => {
    const result = toEngineTasks(items)
    expect(result.map((entry) => entry.id)).toEqual(['t0', 't1'])
    expect(result[1].dependencies).toEqual(['t0'])
  })

  it('escapa el nombre', () => {
    const [first] = toEngineTasks(items)
    expect(first.name).not.toMatch(/[<>"']/)
    expect(first.name).toBe('&#60;img src=x onerror=&#34;a()&#34;&#62;&#38;&#39;')
  })

  it('no muta los elementos', () => {
    const before = JSON.stringify(items)
    toEngineTasks(items)
    expect(JSON.stringify(items)).toBe(before)
  })
})

describe('dependencias editables', () => {
  const items = buildModel([
    task('a'),
    task('b', undefined, undefined, { dependencies: ['a'] }),
    task('c', undefined, undefined, { dependencies: ['b'] }),
    task('d'),
  ]).items

  it('reaches sigue las dependencias de forma transitiva', () => {
    expect(reaches(items, 'c', 'a')).toBe(true)
    expect(reaches(items, 'a', 'c')).toBe(false)
    expect(reaches(items, 'd', 'd')).toBe(true)
  })

  it('reaches no se queda en un ciclo propio', () => {
    const cyclic: GanttItem[] = [
      { key: 't0', id: 'x', name: '', start: '', end: '', progress: 0, dependsOn: ['y'] },
      { key: 't1', id: 'y', name: '', start: '', end: '', progress: 0, dependsOn: ['x'] },
    ]
    expect(reaches(cyclic, 'x', 'z')).toBe(false)
  })

  it.each([
    ['desconocido', 'zzz', 'a', 'invalid-dependency'],
    ['destino desconocido', 'a', 'zzz', 'invalid-dependency'],
    ['sobre sí misma', 'a', 'a', 'invalid-dependency'],
    ['repetida', 'b', 'a', 'invalid-dependency'],
    ['cierra un ciclo', 'a', 'c', 'dependency-cycle'],
    ['válida', 'd', 'a', null],
  ])('linkProblem: %s', (_name, id, dependsOn, expected) => {
    expect(linkProblem(items, id, dependsOn)).toBe(expected)
  })

  it('linkCandidates excluye la propia tarea, sus dependencias y quienes dependen de ella', () => {
    expect(linkCandidates(items, 'b').map((item) => item.id)).toEqual(['d'])
    expect(linkCandidates(items, 'd').map((item) => item.id)).toEqual(['a', 'b', 'c'])
    expect(linkCandidates(items, 'zzz').map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('shiftDates', () => {
  const item = buildModel([task('a', '2026-12-30', '2027-01-02')]).items[0]

  it('mueve la tarea completa y cruza el cambio de mes y de año', () => {
    expect(shiftDates(item, 1, 1)).toEqual({ id: 'a', start: '2026-12-31', end: '2027-01-03' })
    expect(shiftDates(item, -1, -1)).toEqual({ id: 'a', start: '2026-12-29', end: '2027-01-01' })
  })

  it('cambia solo el inicio o solo el fin', () => {
    expect(shiftDates(item, 1, 0)?.start).toBe('2026-12-31')
    expect(shiftDates(item, 0, -1)?.end).toBe('2027-01-01')
  })

  it('rechaza un fin anterior al inicio', () => {
    const single = buildModel([task('a', '2026-12-01', '2026-12-01')]).items[0]
    expect(shiftDates(single, 0, -1)).toBeNull()
    expect(shiftDates(single, 1, 0)).toBeNull()
    expect(shiftDates(single, 1, 1)).toEqual({ id: 'a', start: '2026-12-02', end: '2026-12-02' })
  })

  it('rechaza lo que sale del rango de años representable', () => {
    expect(shiftDates(buildModel([task('a', '9999-12-30', '9999-12-31')]).items[0], 1, 1)).toBeNull()
    expect(shiftDates(buildModel([task('a', '1000-01-01', '1000-01-02')]).items[0], -1, -1)).toBeNull()
  })
})
