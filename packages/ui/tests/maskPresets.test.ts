import { afterEach, describe, expect, it, vi } from 'vitest'
import { registerRegion } from '../src/utils/region'
import { clabeCheckDigit, engineFor, formatRfc, phonePattern, validateClabe, validateRfc, registerMask } from '../src/utils/maskPresets'

try {
  registerRegion({ id: 'test-fr', locale: 'fr-FR', currency: 'EUR', firstDayOfWeek: 1, phoneMask: '## ## ## ## ##' })
} catch {}
try {
  registerRegion({ id: 'test-nomask', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
} catch {}

afterEach(() => vi.restoreAllMocks())

describe('formatRfc', () => {
  it.each([
    ['xaxx010101000', 'XAXX010101000'],
    ['a&ñ000229ab1', 'A&Ñ000229AB1'],
    ['ABC68052', 'ABC68052'],
    ['', ''],
    ['12345', ''],
    ['ab', 'AB'],
    ['ab1', 'AB'],
    ['abc1', 'ABC1'],
    ['abcd1', 'ABCD1'],
    ['abcde', 'ABCD'],
    ['ABCD1234567', 'ABCD1234567'],
    ['ABCD123456789012', 'ABCD123456789'],
    ['ABC0000009999', 'ABC000000999'],
    ['ABC-000000-XYZ', 'ABC000000XYZ'],
    ['😀abc', 'ABC'],
  ])('%j da %j', (text, expected) => {
    expect(formatRfc(text)).toBe(expected)
  })

  it('la homoclave rechaza símbolos y acepta letras y dígitos', () => {
    expect(formatRfc('ABC010101a-9&')).toBe('ABC010101A9')
  })

  it('no acepta letras entre los dígitos de la fecha', () => {
    expect(formatRfc('ABC01a0101')).toBe('ABC010101')
  })
})

describe('validateRfc', () => {
  it.each([
    ['XAXX010101000', null],
    ['A&Ñ000229AB1', null],
    ['ABC680524XYZ', null],
    ['ABC68052', 'incomplete'],
    ['AB', 'incomplete'],
    ['', 'incomplete'],
    ['12345', 'format'],
    ['abc680524xyz', 'format'],
    ['ABC68052499999', 'format'],
    ['XAXX01010100', 'incomplete'],
  ])('%j da %s', (text, expected) => {
    expect(validateRfc(text)).toBe(expected)
  })
})

describe('CLABE', () => {
  it('calcula el dígito verificador', () => {
    expect(clabeCheckDigit('03218000011835971')).toBe(9)
    expect(clabeCheckDigit('00201007777777777')).toBe(1)
    expect(clabeCheckDigit('00000000000000000')).toBe(0)
  })

  it.each([
    ['032180000118359719', null],
    ['002010077777777771', null],
    ['032180000118359718', 'checkDigit'],
    ['03218000011835971', 'incomplete'],
    ['', 'incomplete'],
    ['0321800001183597190', 'incomplete'],
    ['03218000011835971a', 'format'],
  ])('%j da %s', (masked, expected) => {
    expect(validateClabe(masked)).toBe(expected)
  })
})

describe('phonePattern y engineFor', () => {
  it('el teléfono por defecto es el de México', () => {
    expect(phonePattern()).toBe('###-###-####')
    expect(engineFor('phone').format('5512345678')).toBe('551-234-5678')
  })

  it('Estados Unidos y Canadá usan su propio patrón', () => {
    expect(phonePattern('us')).toBe('(###) ###-####')
    expect(engineFor('phone', 'ca').format('5512345678')).toBe('(551) 234-5678')
  })

  it('una región añadida por configuración aplica su máscara', () => {
    expect(engineFor('phone', 'test-fr').format('0612345678')).toBe('06 12 34 56 78')
  })

  it('una región sin máscara de teléfono usa la de México', () => {
    expect(phonePattern('test-nomask')).toBe('###-###-####')
  })

  it('una región desconocida cae a México con aviso', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(phonePattern('no-existe')).toBe('###-###-####')
    expect(warn).toHaveBeenCalled()
  })

  it('el teléfono incompleto es incompleto y el completo es válido', () => {
    const engine = engineFor('phone')
    expect(engine.validate('551-234')).toBe('incomplete')
    expect(engine.validate('551-234-5678')).toBeNull()
  })

  it('rfc y clabe usan sus propias reglas', () => {
    expect(engineFor('rfc').format('xaxx010101000')).toBe('XAXX010101000')
    expect(engineFor('rfc').validate('ABC68052')).toBe('incomplete')
    expect(engineFor('clabe').format('0321-8000 0118359718')).toBe('032180000118359718')
    expect(engineFor('clabe').validate('032180000118359718')).toBe('checkDigit')
    expect(engineFor('clabe').validate('032180000118359719')).toBeNull()
  })

  it('un patrón libre de folio funciona con barra invertida', () => {
    const engine = engineFor('F\\AC-####')
    expect(engine.format('12')).toBe('FAC-12')
    expect(engine.validate('FAC-12')).toBe('incomplete')
    expect(engine.validate('FAC-1234')).toBeNull()
  })

  it('un nombre desconocido no produce texto y avisa una sola vez', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(engineFor('phones').format('5')).toBe('')
    engineFor('phones')
    expect(warn.mock.calls).toEqual([[expect.stringContaining('«phones»')]])
    warn.mockRestore()
  })

  it('un patrón con posiciones editables no avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    engineFor('##-##')
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('registerMask', () => {
  it('registra un patrón propio y lo aplica y valida', () => {
    registerMask('placa', 'AAA-###')
    const engine = engineFor('placa')
    expect(engine.format('abc123')).toBe('abc-123')
    expect(engine.validate('abc-123')).toBeNull()
    expect(engine.validate('abc-1')).toBe('incomplete')
  })

  it('registra un motor con format y validate propios, y sin validate acepta todo', () => {
    registerMask('par', { format: (text) => text.replace(/\D/g, ''), validate: (masked) => (Number(masked) % 2 === 0 ? null : 'checkDigit') })
    registerMask('libre', { format: (text) => text.toUpperCase() })
    expect(engineFor('par').format('1a2')).toBe('12')
    expect(engineFor('par').validate('3')).toBe('checkDigit')
    expect(engineFor('libre').format('ab')).toBe('AB')
    expect(engineFor('libre').validate('AB')).toBeNull()
  })

  it.each([
    ['', '##', 'Falta el nombre de la máscara'],
    ['   ', '##', 'Falta el nombre de la máscara'],
    ['rfc', '##', 'Máscara ya registrada'],
    ['phone', '##', 'Máscara ya registrada'],
    ['fija', 'abc', 'no tiene posiciones editables'],
    ['rota', {}, 'necesita funciones format y validate'],
    ['rota', null, 'necesita funciones format y validate'],
    ['rota', { format: String, validate: 1 }, 'necesita funciones format y validate'],
  ])('rechaza el registro %j con %j', (name, definition, message) => {
    expect(() => registerMask(name, definition as never)).toThrow(message)
  })

  it('no permite registrar dos veces el mismo nombre', () => {
    registerMask('unica', '##')
    expect(() => registerMask('unica', '###')).toThrow('Máscara ya registrada: «unica»')
  })
})
