import { describe, expect, it, vi } from 'vitest'
import type { FormFieldDef, FormRules } from '../src/components/NebulaForm.types'
import { cloneValue, isEqual, isRequired, isVisible, normalizeModel, normalizeValue, toDate, toNumber, validateField } from '../src/utils/form'

const field = (rules?: FormRules, extra: Partial<FormFieldDef> = {}): FormFieldDef => ({ name: 'a', label: 'A', control: 'text', rules, ...extra })
const check = (rules: FormRules, value: unknown) => validateField(field(rules), value, {})

describe('validateField', () => {
  it.each([undefined, null, '', false])('required falla con %j', (value) => {
    expect(check({ required: true }, value)).toEqual({ key: 'required' })
    expect(validateField(field(undefined, { required: true }), value, {})).toEqual({ key: 'required' })
  })

  it.each([0, true, 'a'])('required pasa con %j', (value) => {
    expect(check({ required: true }, value)).toBeUndefined()
  })

  it('isRequired mira el campo y sus reglas', () => {
    expect([isRequired(field()), isRequired(field({ required: true })), isRequired(field(undefined, { required: true }))]).toEqual([false, true, true])
  })

  it('minLength y maxLength pasan en el límite y fallan fuera', () => {
    expect(check({ minLength: 3 }, 'abc')).toBeUndefined()
    expect(check({ minLength: 3 }, 'ab')).toEqual({ key: 'minLength', params: { count: 3 } })
    expect(check({ maxLength: 3 }, 'abc')).toBeUndefined()
    expect(check({ maxLength: 3 }, 'abcd')).toEqual({ key: 'maxLength', params: { count: 3 } })
  })

  it('min y max pasan en el límite y fallan fuera', () => {
    expect(check({ min: 2 }, 2)).toBeUndefined()
    expect(check({ min: 2 }, 1)).toEqual({ key: 'min', params: { value: 2 } })
    expect(check({ max: 2 }, 2)).toBeUndefined()
    expect(check({ max: 2 }, 3)).toEqual({ key: 'max', params: { value: 2 } })
  })

  it('pattern da el mismo resultado al repetirse aunque la expresión sea global', () => {
    const rules = { pattern: /^\d+$/g }
    expect([check(rules, '12'), check(rules, '12')]).toEqual([undefined, undefined])
    expect(check(rules, 'x')).toEqual({ key: 'pattern' })
  })

  it('un opcional vacío no evalúa las reglas de formato', () => {
    for (const value of [undefined, null, '']) expect(check({ minLength: 3, pattern: /x/, min: 1 }, value)).toBeUndefined()
  })

  it('validate recibe valor y modelo, también con el campo vacío, y su texto es el mensaje', () => {
    const validate = vi.fn().mockReturnValueOnce('No coincide').mockReturnValueOnce(undefined)
    const model = { b: 1 }
    expect(validateField(field({ validate }), '', model)).toEqual({ text: 'No coincide' })
    expect(validateField(field({ validate }), 'x', model)).toBeUndefined()
    expect(validate).toHaveBeenNthCalledWith(1, '', model)
  })
})

describe('conversiones', () => {
  it.each([
    ['', undefined],
    ['   ', undefined],
    [undefined, undefined],
    [null, undefined],
    ['abc', undefined],
    ['Infinity', undefined],
    ['0', 0],
    ['-1.5', -1.5],
    [7, 7],
  ])('toNumber(%j) da %j', (input, output) => {
    expect(toNumber(input)).toBe(output)
  })

  it('toDate conserva el día local y descarta lo inválido', () => {
    const date = toDate('2026-03-01')!
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 2, 1, 12])
    const same = new Date(2026, 0, 1)
    expect(toDate(same)).toBe(same)
    for (const value of ['', '2026-02-30', 'ayer', new Date('x'), 5, undefined]) expect(toDate(value)).toBeUndefined()
  })

  it.each(['2026-03-01T10:30', '2026-03-01T10:30:00', '2026-03-01T23:59:59.999Z', '2026-03-01T10:30:00-06:00'])('toDate admite la ISO %s', (value) => {
    expect(toDate(value)?.getTime()).toBe(new Date(value).getTime())
  })

  it.each(['5', '2026', '2026-03', '03/01/2026', 'March 1, 2026', '2026-02-30T10:00', '2026-03-01 10:30', '2026-03-01T25:00', '2026-03-01x'])(
    'toDate descarta %j',
    (value) => {
      expect(toDate(value)).toBeUndefined()
    },
  )

  it('normalizeValue sanea solo si se pide y convierte los numéricos', () => {
    expect(normalizeValue(field(), ' a ', true)).toBe('a')
    expect(normalizeValue(field(), ' a ', false)).toBe(' a ')
    expect(normalizeValue(field(undefined, { control: 'number' }), ' 5 ', false)).toBe(5)
  })

  it('normalizeModel convierte solo los numéricos presentes y no muta el original', () => {
    const fields = [field(undefined, { name: 'n', control: 'number' }), field(undefined, { name: 'falta', control: 'number' })]
    const source = { n: '4', t: ' x ' }
    expect(normalizeModel(source, fields, true)).toStrictEqual({ n: 4, t: 'x' })
    expect(normalizeModel(source, fields, false)).toStrictEqual({ n: 4, t: ' x ' })
    expect(source).toEqual({ n: '4', t: ' x ' })
  })

  it('normalizeModel no inventa claves heredadas del prototipo', () => {
    const fields = [field(undefined, { name: 'toString', control: 'number' })]
    expect(Object.keys(normalizeModel({}, fields, true))).toEqual([])
  })

  it('isVisible usa visibleWhen y es visible sin ella', () => {
    expect(isVisible(field(), {})).toBe(true)
    expect(isVisible(field(undefined, { visibleWhen: (model) => model.x === 1 }), { x: 2 })).toBe(false)
  })
})

describe('copia e igualdad de modelos', () => {
  it('copia en profundidad fechas, arreglos y objetos', () => {
    const source = { when: new Date(2026, 0, 1), list: [{ a: 1 }] }
    const copy = cloneValue(source)
    expect(copy).toEqual(source)
    expect(copy.when).not.toBe(source.when)
    expect(copy.list[0]).not.toBe(source.list[0])
  })

  it.each([
    [{ a: [1, { b: new Date(0) }] }, { a: [1, { b: new Date(0) }] }, true],
    [{ a: undefined }, {}, true],
    [Number.NaN, Number.NaN, true],
    [new Date(0), new Date(1), false],
    [new Date('x'), new Date('y'), true],
    [[1], [1, 2], false],
    [{ a: 1 }, { a: '1' }, false],
    [{ a: 1 }, null, false],
    [[], {}, false],
    [{}, { a: '' }, true],
    [{ a: false }, {}, true],
    [{ a: null }, { a: '' }, true],
    [{ a: '' }, { a: false }, false],
    [{}, { a: 0 }, false],
    [{}, { toString: '' }, true],
  ])('isEqual(%o, %o) es %s', (a, b, expected) => {
    expect(isEqual(a, b)).toBe(expected)
  })
})
