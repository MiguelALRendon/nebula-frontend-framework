import { describe, expect, it } from 'vitest'
import { characterClasses, passwordStrength } from '../src/utils/passwordStrength'

describe('characterClasses', () => {
  it.each([
    ['', 0],
    ['abc', 1],
    ['ABC', 1],
    ['123', 1],
    ['!!!', 1],
    ['aB', 2],
    ['aB1', 3],
    ['aB1!', 4],
    ['ñÑ', 2],
    ['日本', 0],
    ['😀', 1],
  ])('%j tiene %i clases', (text, expected) => {
    expect(characterClasses(text)).toBe(expected)
  })
})

describe('passwordStrength', () => {
  it.each([
    '',
    '1234',
    'Password1',
    'PASSWORD',
    'Contraseña',
    'ADMIN',
    '123456',
    'qwerty',
    'abc123',
    '12345678',
    '123456789',
    '111111',
    'password',
    'password1',
  ])('%j da 0', (text) => {
    expect(passwordStrength(text)).toBe(0)
  })

  it('la lista común no distingue mayúsculas', () => {
    expect(passwordStrength('QWERTY')).toBe(0)
    expect(passwordStrength('Abc123')).toBe(0)
  })

  it('un texto de siete caracteres con tres clases da 1 y con menos da 0', () => {
    expect(passwordStrength('Abc1234')).toBe(1)
    expect(passwordStrength('abc1234')).toBe(0)
    expect(passwordStrength('Abcdefg')).toBe(0)
  })

  it('el límite de ocho caracteres cambia de rama', () => {
    expect(passwordStrength('abcdefgh')).toBe(1)
    expect(passwordStrength('abcd1234')).toBe(2)
    expect(passwordStrength('Abcd1234')).toBe(3)
  })

  it('doce caracteres con dos clases dan 3 y con una clase dan 1', () => {
    expect(passwordStrength('abcdefgh1234')).toBe(3)
    expect(passwordStrength('abcdefghijkl')).toBe(1)
    expect(passwordStrength('abcdefghijk1')).toBe(3)
  })

  it('once caracteres con dos clases dan 2', () => {
    expect(passwordStrength('abcdefgh123')).toBe(2)
  })

  it('doce caracteres con tres clases dan 4 y once con tres dan 3', () => {
    expect(passwordStrength('Abcdefgh1234')).toBe(4)
    expect(passwordStrength('Abcdefgh123')).toBe(3)
  })

  it('cuenta caracteres y no unidades UTF-16', () => {
    expect(passwordStrength('😀😀😀😀😀😀😀😀')).toBe(1)
    expect(passwordStrength('a1A!😀😀😀😀')).toBe(3)
  })

  it('un texto largo con espacios cuenta el espacio como clase', () => {
    expect(passwordStrength('correcto caballo bateria')).toBe(3)
    expect(passwordStrength('correcto caballo')).toBe(3)
    expect(passwordStrength('abcd efg')).toBe(2)
  })

  it('Tr0ub4dor&3xyz da 4 y abc da 0', () => {
    expect(passwordStrength('Tr0ub4dor&3xyz')).toBe(4)
    expect(passwordStrength('abc')).toBe(0)
  })
})
