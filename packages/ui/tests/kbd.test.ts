import { describe, expect, it } from 'vitest'
import { specialKey, splitKeys } from '../src/utils/kbd'

describe('specialKey', () => {
  it.each([
    ['Ctrl', 'ctrl'],
    ['control', 'ctrl'],
    ['Mayús', 'shift'],
    ['mayusculas', 'shift'],
    ['Cmd', 'meta'],
    ['Intro', 'enter'],
    ['Esc', 'escape'],
    ['ArrowUp', 'up'],
    ['left', 'left'],
    ['  Alt ', 'alt'],
  ])('%s es la tecla especial %s', (key, expected) => {
    expect(specialKey(key)).toBe(expected)
  })

  it.each(['K', 'F1', 'constructor', 'toString', '__proto__', ''])('%j no es una tecla especial', (key) => {
    expect(specialKey(key)).toBeUndefined()
  })
})

describe('splitKeys', () => {
  it.each([
    ['Ctrl+K', ['Ctrl', 'K']],
    ['Ctrl + Shift + P', ['Ctrl', 'Shift', 'P']],
    ['Ctrl K', ['Ctrl', 'K']],
    ['Ctrl++', ['Ctrl', '+']],
    ['+', ['+']],
    ['  ', []],
    ['', []],
  ])('separa %j', (combo, expected) => {
    expect(splitKeys(combo)).toEqual(expected)
  })
})
