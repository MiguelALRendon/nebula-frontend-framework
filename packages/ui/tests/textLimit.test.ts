import { describe, expect, it } from 'vitest'
import { clipText, limitLevel, normalizeLimit } from '../src/utils/textLimit'

describe('normalizeLimit', () => {
  it.each([
    [undefined, undefined],
    [Number.NaN, undefined],
    [Number.POSITIVE_INFINITY, undefined],
    [-1, undefined],
    [0, 0],
    [10, 10],
    [10.9, 10],
  ])('%s se normaliza a %s', (value, expected) => {
    expect(normalizeLimit(value)).toBe(expected)
  })
})

describe('clipText', () => {
  it('sin límite devuelve el texto completo', () => {
    expect(clipText('hola mundo', undefined)).toBe('hola mundo')
    expect(clipText('hola', -3)).toBe('hola')
  })

  it('con límite cero deja vacío', () => {
    expect(clipText('hola', 0)).toBe('')
  })

  it('recorta lo que supera el límite y respeta el límite exacto', () => {
    expect(clipText('12345678901234567890', 10)).toBe('1234567890')
    expect(clipText('12345', 5)).toBe('12345')
    expect(clipText('123', 5)).toBe('123')
  })

  it('no parte un par suplente', () => {
    expect(clipText('ab😀', 3)).toBe('ab')
    expect(clipText('ab😀', 4)).toBe('ab😀')
  })

  it('cuenta unidades UTF-16 como el navegador', () => {
    expect(clipText('😀😀😀', 4)).toBe('😀😀')
  })

  it('un pegado enorme se recorta sin truenos', () => {
    expect(clipText('x'.repeat(1_000_000), 20)).toHaveLength(20)
  })

  it('un carácter compuesto con marca combinante cuenta cada unidad', () => {
    expect(clipText('éé', 2)).toBe('é')
  })
})

describe('limitLevel', () => {
  it.each([
    [0, 10, 'normal'],
    [8, 10, 'normal'],
    [9, 10, 'warning'],
    [10, 10, 'error'],
    [11, 10, 'error'],
    [0, 0, 'error'],
    [5, undefined, 'normal'],
    [100, -1, 'normal'],
    [89, 100, 'normal'],
    [90, 100, 'warning'],
  ])('%s de %s es %s', (length, max, expected) => {
    expect(limitLevel(length, max)).toBe(expected)
  })
})
