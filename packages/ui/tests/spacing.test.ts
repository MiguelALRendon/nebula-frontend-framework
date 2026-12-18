import { describe, expect, it } from 'vitest'
import { SPACE_DEFAULT, spaceIndex, spaceVar } from '../src/utils/spacing'

describe('spaceIndex', () => {
  it.each([
    [4, 4],
    [1, 1],
    [9, 9],
    [0, 1],
    [-3, 1],
    [12, 9],
    [3.4, 3],
    [3.6, 4],
  ])('%s se acota a %s', (value, expected) => {
    expect(spaceIndex(value)).toBe(expected)
  })

  it.each([Number.NaN, Infinity, -Infinity, '4', null, undefined, {}])('%s no numérico usa el defecto', (value) => {
    expect(spaceIndex(value)).toBe(SPACE_DEFAULT)
  })

  it('acepta otro defecto', () => {
    expect(spaceIndex('x', 2)).toBe(2)
  })
})

describe('spaceVar', () => {
  it('devuelve la variable del token', () => {
    expect(spaceVar(6)).toBe('var(--sp-6)')
    expect(spaceVar(Number.NaN)).toBe('var(--sp-4)')
  })
})
