import { describe, expect, it } from 'vitest'
import { initials } from '../src'

describe('initials', () => {
  it.each([
    ['Ana Ruiz', 'AR'],
    ['  casa   marea norte ', 'CM'],
    ['Alba', 'A'],
    ['', ''],
  ])('de %j obtiene %j', (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})
