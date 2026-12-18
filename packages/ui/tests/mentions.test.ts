import { describe, expect, it } from 'vitest'
import { applyMention, mentionQuery, splitMentions, toMentionMap } from '../src/utils/mentions'

const known = toMentionMap([
  { id: 'ana', label: 'Ana Pérez' },
  { id: 'luis', label: 'Luis' },
])

describe('mentionQuery', () => {
  it('detecta la consulta antes del cursor', () => {
    expect(mentionQuery('hola @ma', 8)).toBe('ma')
    expect(mentionQuery('@', 1)).toBe('')
    expect(mentionQuery('hola @ma y más', 8)).toBe('ma')
  })

  it('sin arroba suelta o dentro de una palabra no hay consulta', () => {
    expect(mentionQuery('correo@dominio', 14)).toBeNull()
    expect(mentionQuery('hola @ma ', 9)).toBeNull()
    expect(mentionQuery('hola', 4)).toBeNull()
  })
})

describe('applyMention', () => {
  it('sustituye la consulta por el token y deja el cursor tras él', () => {
    expect(applyMention('hola @ma', 8, 'maria')).toEqual({ text: 'hola @maria ', caret: 12 })
    expect(applyMention('hola @ma resto', 8, 'maria')).toEqual({ text: 'hola @maria  resto', caret: 12 })
    expect(applyMention('@', 1, 'x')).toEqual({ text: '@x ', caret: 3 })
  })

  it('sin consulta no cambia nada', () => {
    expect(applyMention('hola', 4, 'x')).toBeNull()
  })
})

describe('toMentionMap', () => {
  it('descarta entradas inválidas y repetidas', () => {
    const map = toMentionMap([null, { id: 1, label: 'x' }, { id: 'a', label: 'A' }, { id: 'a', label: 'B' }, { id: 'b' }])
    expect([...map]).toEqual([['a', 'A']])
    expect(toMentionMap('x').size).toBe(0)
  })
})

describe('splitMentions', () => {
  it('muestra la etiqueta del token completo y deja literal el resto', () => {
    expect(splitMentions('hola @ana y @anabel', known)).toEqual([
      { text: 'hola ', mention: false },
      { text: '@Ana Pérez', mention: true },
      { text: ' y ', mention: false },
      { text: '@anabel', mention: false },
    ])
  })

  it('separa la puntuación final del token', () => {
    expect(splitMentions('gracias @luis, @ana.', known)).toEqual([
      { text: 'gracias ', mention: false },
      { text: '@Luis', mention: true },
      { text: ',', mention: false },
      { text: ' ', mention: false },
      { text: '@Ana Pérez', mention: true },
      { text: '.', mention: false },
    ])
  })

  it('un cuerpo vacío o no textual no da partes ni falla', () => {
    expect(splitMentions('', known)).toEqual([])
    expect(splitMentions(undefined as unknown as string, known)).toEqual([])
    expect(splitMentions('@', known)).toEqual([{ text: '@', mention: false }])
  })
})
