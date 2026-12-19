import { describe, expect, it } from 'vitest'
import {
  buildLayout,
  buildModel,
  buildPeriod,
  columnTime,
  DEFAULT_RANGE,
  MAX_SCHEDULER_ITEMS,
  normalizeDate,
  normalizeRange,
  normalizeView,
  parseDateTime,
  shiftPeriod,
  verticalNeighbor,
} from '../src/utils/schedulerModel'

const resources = [
  { id: 'r1', name: 'Sala A' },
  { id: 'r2', name: 'Sala B' },
]
const event = (id: string, start: string, end: string, resourceId = 'r1') => ({ id, resourceId, start, end, title: id })
const range = { startHour: 8, endHour: 18, slotMinutes: 30 }

describe('parseDateTime', () => {
  it('acepta fecha-hora local con o sin segundos', () => {
    expect(parseDateTime('2026-12-01T09:30')).toBe(parseDateTime('2026-12-01T09:30:00'))
    expect((parseDateTime('2026-12-01T10:00') as number) - (parseDateTime('2026-12-01T09:00') as number)).toBe(60)
    expect((parseDateTime('2026-12-01T09:00:30') as number) - (parseDateTime('2026-12-01T09:00') as number)).toBe(0.5)
  })

  it.each([
    '2026-12-01',
    '2026-12-01T24:00',
    '2026-12-01T09:60',
    '2026-12-01T09:00:60',
    '2026-02-31T09:00',
    '0999-12-01T09:00',
    '2026-12-01 09:00',
    '',
    null,
    42,
  ])('rechaza %s', (value) => {
    expect(parseDateTime(value)).toBeNull()
  })
})

describe('normalizeRange', () => {
  it('conserva un rango válido', () => {
    expect(normalizeRange(6, 20, 15)).toEqual({ range: { startHour: 6, endHour: 20, slotMinutes: 15 }, valid: true })
  })

  it.each([
    [10, 10, 30],
    [18, 8, 30],
    [8, 18, 0],
    [8, 18, -5],
    [8, 18, 45],
    [-1, 18, 30],
    [8, 25, 30],
    [8.5, 18, 30],
    [8, 18, 30.5],
    [8, 18, 'x'],
    [undefined, undefined, undefined],
  ])('cae a los valores por defecto con %s, %s, %s', (start, end, slot) => {
    expect(normalizeRange(start, end, slot)).toEqual({ range: { ...DEFAULT_RANGE }, valid: false })
  })
})

describe('vista, fecha y semana', () => {
  it('normaliza la vista', () => {
    expect(normalizeView('day')).toBe('day')
    expect(normalizeView('month')).toBe('week')
  })

  it('normaliza la fecha ancla', () => {
    expect(normalizeDate('2026-12-10', '2026-12-18')).toEqual({ date: '2026-12-10', valid: true })
    for (const bad of ['2026-13-01', 'x', 3, '0500-01-01']) expect(normalizeDate(bad, '2026-12-18')).toEqual({ date: '2026-12-18', valid: false })
  })

  it('avanza un día o una semana y no baja del año 1000', () => {
    expect(shiftPeriod('2026-12-31', 'day', 1)).toBe('2027-01-01')
    expect(shiftPeriod('2026-12-31', 'week', -1)).toBe('2026-12-24')
    expect(shiftPeriod('1000-01-01', 'day', -1)).toBe('1000-01-01')
  })
})

describe('buildModel', () => {
  it('acepta recursos y eventos válidos sin errores', () => {
    const model = buildModel(resources, [event('e1', '2026-12-14T09:00', '2026-12-14T10:00')])
    expect(model.rows).toHaveLength(2)
    expect(model.items).toHaveLength(1)
    expect(model.errors).toEqual([])
  })

  it('descarta eventos inválidos y avisa una sola vez', () => {
    const model = buildModel(resources, [
      event('ok', '2026-12-14T09:00', '2026-12-14T10:00'),
      event('igual', '2026-12-14T09:00', '2026-12-14T09:00'),
      event('revés', '2026-12-14T10:00', '2026-12-14T09:00'),
      event('sin-recurso', '2026-12-14T09:00', '2026-12-14T10:00', 'nada'),
      event('fecha', '2026-02-31T09:00', '2026-12-14T10:00'),
      event('ok', '2026-12-14T11:00', '2026-12-14T12:00'),
      { id: '', resourceId: 'r1', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: 'x' },
      null,
      'texto',
    ])
    expect(model.items.map((item) => item.id)).toEqual(['ok'])
    expect(model.errors).toEqual(['invalid-event'])
  })

  it('descarta recursos sin id o repetidos y tolera un nombre ausente', () => {
    const model = buildModel([{ id: 'a', name: 'A' }, { id: 'a', name: 'B' }, { id: '' }, { id: 'c' }, null, 7], [])
    expect(model.rows).toEqual([
      { id: 'a', name: 'A' },
      { id: 'c', name: '' },
    ])
    expect(model.errors).toEqual(['invalid-resource'])
  })

  it('entradas que no son arreglos dan un modelo vacío', () => {
    expect(buildModel(undefined, 'x')).toEqual({ rows: [], items: [], errors: [] })
  })

  it('un evento sin título queda con título vacío', () => {
    expect(buildModel(resources, [{ id: 'e', resourceId: 'r1', start: '2026-12-14T09:00', end: '2026-12-14T10:00' }]).items[0].title).toBe('')
  })

  it('recorta a 5 000 y emite too-many-items', () => {
    const many = Array.from({ length: MAX_SCHEDULER_ITEMS + 3 }, (_, index) => ({
      id: `e${index}`,
      resourceId: 'r1',
      start: '2026-12-14T09:00',
      end: '2026-12-14T10:00',
      title: '',
    }))
    const model = buildModel(resources, many)
    expect(model.items).toHaveLength(MAX_SCHEDULER_ITEMS)
    expect(model.errors).toEqual(['too-many-items'])
    const rows = Array.from({ length: MAX_SCHEDULER_ITEMS + 1 }, (_, index) => ({ id: `r${index}`, name: '' }))
    expect(buildModel(rows, []).rows).toHaveLength(MAX_SCHEDULER_ITEMS)
  })
})

describe('buildPeriod', () => {
  it('la vista día tiene 20 ranuras de 30 minutos entre 08:00 y 18:00', () => {
    const { columns, windows } = buildPeriod('day', '2026-12-14', range, 1)
    expect(columns).toHaveLength(20)
    expect(columns[1].start - columns[0].start).toBe(30)
    expect(windows).toHaveLength(1)
    expect(windows[0].columns).toBe(20)
    expect(columnTime(columns[0]).getHours()).toBe(8)
    expect(columnTime(columns[19]).getMinutes()).toBe(30)
  })

  it('la vista semana tiene 7 columnas que empiezan según la región', () => {
    expect(buildPeriod('week', '2026-12-16', range, 1).columns.map((column) => column.date)[0]).toBe('2026-12-14')
    const sunday = buildPeriod('week', '2026-12-16', range, 0)
    expect(sunday.columns).toHaveLength(7)
    expect(sunday.columns[0].date).toBe('2026-12-13')
    expect(sunday.windows.every((window) => window.columns === 1)).toBe(true)
  })
})

describe('buildLayout', () => {
  const layout = (events: unknown[], view: 'day' | 'week' = 'day', date = '2026-12-14') => buildLayout(buildModel(resources, events), view, date, range, 1)

  it('coloca un evento por su ranura y su ancho', () => {
    const { segments } = layout([event('e', '2026-12-14T09:00', '2026-12-14T10:30')])
    expect(segments).toHaveLength(1)
    expect(segments[0].column).toBe(2)
    expect(segments[0].left).toBeCloseTo(2 / 20)
    expect(segments[0].width).toBeCloseTo(3 / 20)
    expect(segments[0].lane).toBe(0)
  })

  it('los eventos traslapados del mismo recurso usan carriles distintos', () => {
    const { segments, lanes } = layout([
      event('a', '2026-12-14T09:00', '2026-12-14T11:00'),
      event('b', '2026-12-14T10:00', '2026-12-14T12:00'),
      event('c', '2026-12-14T11:00', '2026-12-14T12:00'),
      event('otro', '2026-12-14T09:00', '2026-12-14T11:00', 'r2'),
    ])
    const lane = (id: string) => segments.find((segment) => segment.eventId === id)!.lane
    expect(lane('a')).toBe(0)
    expect(lane('b')).toBe(1)
    expect(lane('c')).toBe(0)
    expect(lane('otro')).toBe(0)
    expect(lanes).toEqual([2, 1])
  })

  it('eventos contiguos comparten carril', () => {
    const { lanes } = layout([event('a', '2026-12-14T09:00', '2026-12-14T10:00'), event('b', '2026-12-14T10:00', '2026-12-14T11:00')])
    expect(lanes).toEqual([1, 1])
  })

  it('recorta lo que sale del horario y omite lo que cae fuera', () => {
    const { segments } = layout([
      event('antes', '2026-12-14T06:00', '2026-12-14T09:00'),
      event('despues', '2026-12-14T17:00', '2026-12-14T21:00'),
      event('fuera', '2026-12-14T19:00', '2026-12-14T20:00'),
      event('otro-dia', '2026-12-15T09:00', '2026-12-15T10:00'),
    ])
    expect(segments.map((segment) => segment.eventId).sort()).toEqual(['antes', 'despues'])
    const before = segments.find((segment) => segment.eventId === 'antes')!
    expect(before.left).toBe(0)
    expect(before.width).toBeCloseTo(2 / 20)
    const after = segments.find((segment) => segment.eventId === 'despues')!
    expect(after.left + after.width).toBeCloseTo(1)
  })

  it('un evento que cruza días da un segmento por día en la semana y uno en la vista día', () => {
    const crossing = [event('largo', '2026-12-14T16:00', '2026-12-16T09:00')]
    const week = layout(crossing, 'week')
    expect(week.segments.map((segment) => segment.column)).toEqual([0, 1, 2])
    expect(week.segments[1].width).toBeCloseTo(1 / 7)
    const day = layout(crossing, 'day', '2026-12-15')
    expect(day.segments).toHaveLength(1)
    expect(day.segments[0].width).toBeCloseTo(1)
  })

  it('un evento fuera de la semana mostrada no aparece', () => {
    expect(layout([event('x', '2026-12-21T09:00', '2026-12-21T10:00')], 'week').segments).toEqual([])
  })

  it('ordena por recurso y posición', () => {
    const { segments } = layout([
      event('b', '2026-12-14T11:00', '2026-12-14T12:00'),
      event('a', '2026-12-14T09:00', '2026-12-14T10:00'),
      event('c', '2026-12-14T09:00', '2026-12-14T10:00', 'r2'),
    ])
    expect(segments.map((segment) => segment.eventId)).toEqual(['a', 'b', 'c'])
  })
})

describe('verticalNeighbor', () => {
  const { segments } = buildLayout(
    buildModel(
      [...resources, { id: 'r3', name: 'C' }],
      [
        event('a1', '2026-12-14T08:00', '2026-12-14T09:00'),
        event('a2', '2026-12-14T15:00', '2026-12-14T16:00'),
        event('c1', '2026-12-14T14:30', '2026-12-14T15:30', 'r3'),
        event('c2', '2026-12-14T08:00', '2026-12-14T08:30', 'r3'),
      ],
    ),
    'day',
    '2026-12-14',
    range,
    1,
  )
  const key = (id: string) => segments.find((segment) => segment.eventId === id)!.key

  it('salta los recursos sin eventos y elige el más cercano en horizontal', () => {
    expect(verticalNeighbor(segments, key('a2'), 1)).toBe(key('c1'))
    expect(verticalNeighbor(segments, key('a1'), 1)).toBe(key('c2'))
    expect(verticalNeighbor(segments, key('c1'), -1)).toBe(key('a2'))
  })

  it('en el borde se queda y una clave desconocida no tiene vecino', () => {
    expect(verticalNeighbor(segments, key('a1'), -1)).toBe(key('a1'))
    expect(verticalNeighbor(segments, 'zzz', 1)).toBeUndefined()
  })
})
