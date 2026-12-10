import { describe, expect, it } from 'vitest'
import { matchesText, normalizeText } from '../src/utils/textFilter'

describe('normalizeText', () => {
  it('quita acentos y diéresis y pasa a minúsculas', () => {
    expect(normalizeText('ÁLVARO Pingüino')).toBe('alvaro pinguino')
  })

  it('una cadena vacía sigue vacía', () => {
    expect(normalizeText('')).toBe('')
  })
})

describe('matchesText', () => {
  it('una consulta con espacios alrededor coincide igual que sin ellos', () => {
    expect(matchesText('Madrid', '  mad  ')).toBe(true)
  })

  it('un texto que no está contenido no coincide', () => {
    expect(matchesText('Madrid', 'lima')).toBe(false)
  })

  it('la consulta vacía coincide con todo', () => {
    expect(matchesText('Madrid', '')).toBe(true)
  })

  it('«MALAGA» coincide con «Málaga»', () => {
    expect(matchesText('Málaga', 'MALAGA')).toBe(true)
  })
})
