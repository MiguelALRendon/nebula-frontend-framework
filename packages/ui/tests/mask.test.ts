import { describe, expect, it } from 'vitest'
import { applyMask, isComplete, tokenCount, unmask } from '../src/utils/mask'

const PHONE = '###-###-####'

describe('applyMask adversarial', () => {
  it.each([
    ['abc', '###', ''],
    ['12ab34', '######', '1234'],
    ['!!!', '***', ''],
    ['   ', 'AAA', ''],
    ['1😀2', '###', '12'],
    ['😀', '***', ''],
    ['1234567890123', '###', '123'],
    ['', '###-###', ''],
    ['5', '', ''],
  ])('%j con %j da %j', (text, pattern, expected) => {
    expect(applyMask(text, pattern)).toBe(expected)
  })

  it('un texto más largo que la máscara se recorta', () => {
    expect(applyMask('55123456789999', PHONE)).toBe('551-234-5678')
  })

  it('una letra no entra en una posición de dígito y un dígito no entra en una de letra', () => {
    expect(applyMask('a1', '#A')).toBe('1')
    expect(applyMask('1a', '#A')).toBe('1a')
    expect(applyMask('11', 'AA')).toBe('')
  })

  it('la letra acepta acentos y eñes y no acepta símbolos', () => {
    expect(applyMask('ñá&', 'AAA')).toBe('ñá')
  })

  it('el comodín acepta letras y dígitos pero no signos', () => {
    expect(applyMask('a-1_b', '***')).toBe('a1b')
  })

  it('el literal pendiente no se escribe hasta que llega un dato', () => {
    expect(applyMask('551', PHONE)).toBe('551')
    expect(applyMask('5512', PHONE)).toBe('551-2')
  })

  it('teclear el literal pendiente lo consume sin duplicarlo', () => {
    expect(applyMask('551-234', PHONE)).toBe('551-234')
    expect(applyMask('551--234', PHONE)).toBe('551-234')
  })

  it('un literal fuera de lugar se descarta', () => {
    expect(applyMask('-551', PHONE)).toBe('551')
    expect(applyMask('5-5', PHONE)).toBe('55')
  })

  it('el pegado con el formato de otra región se reformatea', () => {
    expect(applyMask('(551) 234-5678', PHONE)).toBe('551-234-5678')
    expect(applyMask('551-234-5678', '(###) ###-####')).toBe('(551) 234-5678')
  })

  it('la barra invertida vuelve literal el carácter siguiente', () => {
    expect(applyMask('1234', 'F\\AC-####')).toBe('FAC-1234')
    expect(applyMask('f', 'F\\AC-####')).toBe('')
    expect(applyMask('F', 'F\\AC-####')).toBe('')
    expect(applyMask('F1', 'F\\AC-####')).toBe('FAC-1')
  })

  it('una barra invertida al final del patrón es un literal', () => {
    expect(applyMask('1', '#\\')).toBe('1')
    expect(applyMask('12', '#\\')).toBe('1')
  })

  it('el literal igual a una letra de token no se confunde con el dato', () => {
    expect(applyMask('a1b2c3', 'A#A #A#')).toBe('a1b 2c3')
  })

  it('con paréntesis y espacio escribe (551) 234-5678', () => {
    expect(applyMask('5512345678', '(###) ###-####')).toBe('(551) 234-5678')
  })

  it('con el literal pendiente tecleado primero lo consume', () => {
    expect(applyMask('(5', '(###) ###')).toBe('(5')
    expect(applyMask('(551)', '(###) ###')).toBe('(551')
    expect(applyMask('(551) 2', '(###) ###')).toBe('(551) 2')
  })
})

describe('unmask, tokenCount e isComplete', () => {
  it('unmask devuelve solo los caracteres de dato', () => {
    expect(unmask('551-234-5678', PHONE)).toBe('5512345678')
    expect(unmask('(551) 234', '(###) ###-####')).toBe('551234')
    expect(unmask('FAC-12', 'F\\AC-####')).toBe('12')
  })

  it('unmask reformatea antes de extraer', () => {
    expect(unmask('5512x34', PHONE)).toBe('551234')
    expect(unmask('', PHONE)).toBe('')
  })

  it('cuenta las posiciones de dato', () => {
    expect(tokenCount(PHONE)).toBe(10)
    expect(tokenCount('F\\AC-####')).toBe(4)
    expect(tokenCount('A#A #A#')).toBe(6)
    expect(tokenCount('')).toBe(0)
    expect(tokenCount('abc')).toBe(0)
  })

  it('está completo solo con todas las posiciones llenas', () => {
    expect(isComplete('551-234-5678', PHONE)).toBe(true)
    expect(isComplete('551-234-567', PHONE)).toBe(false)
    expect(isComplete('', PHONE)).toBe(false)
    expect(isComplete('a1b 2c3', 'A#A #A#')).toBe(true)
  })

  it('un patrón sin posiciones de dato nunca está completo con texto vacío distinto', () => {
    expect(isComplete('', '')).toBe(true)
  })
})
