import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { createI18n } from '../src/utils/i18n'
import { registerRegion } from '../src/utils/region'
import {
  currencyDigits,
  currencySymbol,
  parseNumber,
  rangeMessageKey,
  roundTo,
  stepNumber,
  stepOf,
  useNumericEditor,
  useNumericField,
  type NumericSpec,
  type NumericUi,
} from '../src/utils/useNumericField'
import { clamp } from '../src/utils/number'

try {
  registerRegion({ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
} catch {}

const MX = { decimal: '.', group: ',' }
const DE = { decimal: ',', group: '.' }
const FR = { decimal: ',', group: ' ' }
const NONE = { decimal: '.', group: '' }

describe('parseNumber inválidos', () => {
  it.each([
    '',
    '   ',
    'abc',
    '1e9',
    '1E9',
    '1,23',
    '1,2345',
    '12,34.5',
    '--5',
    '+5',
    '1.2.3',
    '-',
    '.',
    ',',
    '1 000',
    '1.234,5',
    'Infinity',
    'NaN',
    '٣٤',
    '5-',
    '1,234,',
    ',234',
    '$5',
    '5%',
    '0x10',
  ])('%j se rechaza en México', (text) => {
    expect(parseNumber(text, MX)).toBeNull()
  })

  it('un número gigante que se desborda se rechaza', () => {
    expect(parseNumber('9'.repeat(400), MX)).toBeNull()
  })

  it('el formato alemán rechaza el formato de México', () => {
    expect(parseNumber('1,234.5', DE)).toBeNull()
  })

  it('sin separador de miles la coma se rechaza', () => {
    expect(parseNumber('1,234', NONE)).toBeNull()
  })

  it('el grupo de espacio fino no acepta un punto como millar', () => {
    expect(parseNumber('1.234', FR)).toBeNull()
  })
})

describe('parseNumber válidos', () => {
  it.each([
    ['1,234.5', 1234.5],
    ['1234', 1234],
    ['0', 0],
    ['-5', -5],
    ['.5', 0.5],
    ['5.', 5],
    ['-.5', -0.5],
    ['  42  ', 42],
    ['1,234,567.89', 1234567.89],
    ['999', 999],
    ['−5', -5],
    ['007', 7],
  ])('%j en México da %s', (text, expected) => {
    expect(parseNumber(text, MX)).toBe(expected)
  })

  it('-0 se normaliza a 0 sin signo', () => {
    expect(Object.is(parseNumber('-0', MX), 0)).toBe(true)
    expect(Object.is(parseNumber('-0.0', MX), 0)).toBe(true)
  })

  it('el formato alemán entiende 1.234,5', () => {
    expect(parseNumber('1.234,5', DE)).toBe(1234.5)
    expect(parseNumber('-1.234.567,25', DE)).toBe(-1234567.25)
  })

  it('el grupo de espacio acepta espacio normal, duro y fino', () => {
    expect(parseNumber('1 234,5', FR)).toBe(1234.5)
    expect(parseNumber('1 234,5', FR)).toBe(1234.5)
    expect(parseNumber('1 234,5', FR)).toBe(1234.5)
  })

  it('sin separador de miles solo hay dígitos y decimal', () => {
    expect(parseNumber('1234.5', NONE)).toBe(1234.5)
  })

  it('un punto decimal en el formato alemán se rechaza si no es el separador', () => {
    expect(parseNumber('12.5', DE)).toBeNull()
  })
})

describe('clamp, roundTo, snapNumber y stepOf', () => {
  it.each([
    [5, 0, 10, 5],
    [-1, 0, 10, 0],
    [11, 0, 10, 10],
    [0, 0, 10, 0],
    [10, 0, 10, 10],
    [5, undefined, undefined, 5],
    [-100, undefined, 10, -100],
    [100, 0, undefined, 100],
    [5, Number.NaN, Number.NaN, 5],
    [5, 8, 3, 8],
    [20, 8, 3, 8],
  ])('recortar %s entre %s y %s da %s', (value, min, max, expected) => {
    expect(clamp(value, min, max)).toBe(expected)
  })

  it('redondear respeta los decimales y quita el -0', () => {
    expect(roundTo(1.2345, 2)).toBe(1.23)
    expect(roundTo(1.235, 1)).toBe(1.2)
    expect(roundTo(-0.001, 2)).toBe(0)
    expect(Object.is(roundTo(-0.001, 2), 0)).toBe(true)
    expect(roundTo(7.9, 0)).toBe(8)
  })

  it('los decimales negativos cuentan como cero y más de 20 se limitan', () => {
    expect(roundTo(2.5, -3)).toBe(3)
    expect(roundTo(1 / 3, 99)).toBe(Number((1 / 3).toFixed(20)))
  })

  it('sumar un paso elimina el error de coma flotante', () => {
    expect(stepNumber(0.1, 1, 0.2)).toBe(0.3)
    expect(stepNumber(0.2, 1, 0.1)).toBe(0.3)
    expect(stepNumber(10.5, 1, 0.5)).toBe(11)
    expect(stepNumber(0.3, -1, 0.1)).toBe(0.2)
  })

  it('el resultado tiene tantos decimales como el mayor entre la base y el paso', () => {
    expect(stepNumber(1.25, 1, 1)).toBe(2.25)
    expect(stepNumber(1, 1, 0.125)).toBe(1.125)
  })

  it('con precisión explícita redondea a ella', () => {
    expect(stepNumber(0.46, 1, 1, 1)).toBe(1.5)
    expect(stepNumber(1.5, 1, 0.01, 0)).toBe(2)
  })

  it('la dirección resta cuando es -1', () => {
    expect(stepNumber(5, -1, 2)).toBe(3)
    expect(stepNumber(5, 1, 2)).toBe(7)
  })

  it.each([
    [2, 2],
    [0.5, 0.5],
    [0, 1],
    [-3, 1],
    [Number.NaN, 1],
    [Number.POSITIVE_INFINITY, 1],
    [undefined, 1],
  ])('el paso %s se usa como %s', (step, expected) => {
    expect(stepOf(step)).toBe(expected)
  })

  it('el mensaje de rango depende de qué límites existen', () => {
    expect(rangeMessageKey(0, 10)).toBe('nebula.numeric.outOfRange')
    expect(rangeMessageKey(0, undefined)).toBe('nebula.numeric.atLeast')
    expect(rangeMessageKey(undefined, 10)).toBe('nebula.numeric.atMost')
    expect(rangeMessageKey(Number.NaN, 10)).toBe('nebula.numeric.atMost')
    expect(rangeMessageKey(0, Number.NaN)).toBe('nebula.numeric.atLeast')
  })

  it('los decimales y el símbolo de la moneda salen de Intl', () => {
    expect(currencyDigits('es-MX', 'MXN')).toBe(2)
    expect(currencyDigits('es-MX', 'JPY')).toBe(0)
    expect(currencyDigits('es-MX', 'KWD')).toBe(3)
    expect(currencySymbol('es-MX', 'MXN')).toBe('$')
    expect(currencySymbol('es-MX', 'USD')).toBe('USD')
    expect(currencySymbol('de-DE', 'EUR')).toBe('€')
  })
})

const field = (spec: Partial<NumericSpec> = {}) => useNumericField(() => ({ kind: 'number', region: 'mx', ...spec }))

describe('useNumericField formato y análisis por región', () => {
  it.each([
    ['mx', '1,234.5', 1234.5],
    ['us', '1,234.5', 1234.5],
    ['ca', '1,234.5', 1234.5],
    ['test-de', '1.234,5', 1234.5],
  ])('en %s el texto %j se interpreta como %s', (region, text, expected) => {
    expect(field({ region }).parse(text)).toBe(expected)
  })

  it('el formato mexicano rechaza el alemán y viceversa', () => {
    expect(field({ region: 'mx' }).parse('1.234,5')).toBeNull()
    expect(field({ region: 'test-de' }).parse('1,234.5')).toBeNull()
  })

  it.each([
    ['mx', '1,234.5'],
    ['us', '1,234.5'],
    ['ca', '1,234.5'],
    ['test-de', '1.234,5'],
  ])('en %s 1234.5 se muestra %s', (region, text) => {
    expect(field({ region }).format(1234.5)).toBe(text)
  })

  it('sin límite de decimales no corta a tres', () => {
    expect(field().format(1.23456789)).toBe('1.23456789')
  })

  it('la precisión limita los decimales mostrados', () => {
    expect(field({ precision: 2 }).format(1.23456)).toBe('1.23')
    expect(field({ precision: 0 }).format(1.5)).toBe('2')
  })

  it('al editar no hay separador de miles y sí el decimal de la región', () => {
    expect(field().formatEdit(1234567.5)).toBe('1234567.5')
    expect(field({ region: 'test-de' }).formatEdit(1234567.5)).toBe('1234567,5')
    expect(field({ precision: 1 }).formatEdit(2.46)).toBe('2.5')
  })

  it('sin región usa la activa, que es México', () => {
    expect(useNumericField(() => ({ kind: 'number' })).format(1234.5)).toBe('1,234.5')
  })
})

describe('useNumericField moneda', () => {
  const money = (spec: Partial<NumericSpec> = {}) => field({ kind: 'currency', ...spec })

  it('-1234.5 en MXN con formato de México muestra -$1,234.50', () => {
    expect(money().format(-1234.5)).toBe('-$1,234.50')
  })

  it('la moneda por defecto es la de la región', () => {
    expect(money({ region: 'us' }).format(1234.5)).toBe('$1,234.50')
    expect(money({ region: 'ca' }).format(1234.5)).toBe('$1,234.50')
    expect(money({ region: 'test-de' }).format(1234.5)).toBe('1.234,50 €')
  })

  it('una moneda explícita distinta de la región se respeta', () => {
    expect(money({ currency: 'USD' }).format(1234.5)).toBe('USD 1,234.50')
    expect(money({ region: 'us', currency: 'CAD' }).format(1234.5)).toBe('CA$1,234.50')
  })

  it('una moneda igual a la de la región da el mismo formato que sin ella', () => {
    expect(money({ currency: 'MXN' }).format(-1234.5)).toBe(money().format(-1234.5))
  })

  it.each(['', 'XXXX', 'mxn', '$', 'ZZZ1'])('una moneda inválida %j cae a la de la región', (currency) => {
    expect(money({ currency }).currency()).toBe('MXN')
    expect(money({ currency }).format(1)).toBe('$1.00')
  })

  it('una moneda válida se conserva', () => {
    expect(money({ currency: 'EUR' }).currency()).toBe('EUR')
  })

  it.each([
    ['$1,234.50', 1234.5],
    ['-$1,234.50', -1234.5],
    ['  $ 1,234.5  ', 1234.5],
    ['1,234.5', 1234.5],
    ['-1234.5', -1234.5],
  ])('el texto %j se interpreta como %s en MXN', (text, expected) => {
    expect(money().parse(text)).toBe(expected)
  })

  it('con USD en México el prefijo USD se quita', () => {
    expect(money({ currency: 'USD' }).parse('USD 1,234.50')).toBe(1234.5)
  })

  it('en la región alemana se quita el símbolo y los espacios', () => {
    expect(money({ region: 'test-de' }).parse('-1.234,50 €')).toBe(-1234.5)
  })

  it('un símbolo ajeno se rechaza', () => {
    expect(money().parse('€1,234')).toBeNull()
  })

  it('tecleado con tres decimales se redondea a los de la moneda', () => {
    expect(money().commit('1234.567')).toEqual({ kind: 'ok', value: 1234.57, clamped: false })
  })

  it('una moneda sin decimales redondea a enteros', () => {
    expect(money({ region: 'us', currency: 'JPY' }).commit('1234.6')).toEqual({ kind: 'ok', value: 1235, clamped: false })
  })

  it('sin permitir negativos el signo se descarta', () => {
    expect(money({ allowNegative: false }).commit('-50')).toEqual({ kind: 'ok', value: 50, clamped: false })
  })

  it('permitiendo negativos el signo se conserva', () => {
    expect(money({ allowNegative: true }).commit('-50')).toEqual({ kind: 'ok', value: -50, clamped: false })
    expect(money().commit('-50')).toEqual({ kind: 'ok', value: -50, clamped: false })
  })

  it('sin negativos el mínimo efectivo es cero, o el propio si es mayor', () => {
    expect(money({ allowNegative: false }).bounds()).toEqual({ min: 0, max: undefined })
    expect(money({ allowNegative: false, min: -10 }).bounds().min).toBe(0)
    expect(money({ allowNegative: false, min: 10 }).bounds().min).toBe(10)
  })

  it('con negativos permitidos el mínimo no se toca', () => {
    expect(money({ min: -10, max: 99 }).bounds()).toEqual({ min: -10, max: 99 })
    expect(money().bounds()).toEqual({ min: undefined, max: undefined })
  })

  it('un máximo menor que el mínimo efectivo se colapsa al mínimo', () => {
    expect(money({ allowNegative: false, max: -5 }).bounds()).toEqual({ min: 0, max: 0 })
  })

  it('fuera de los límites se recorta y avisa', () => {
    expect(money({ min: 0, max: 100 }).commit('500')).toEqual({ kind: 'ok', value: 100, clamped: true })
  })
})

describe('useNumericField confirmación', () => {
  it.each(['', '   ', '\t'])('el texto vacío %j es vacío', (text) => {
    expect(field().commit(text)).toEqual({ kind: 'empty' })
  })

  it.each(['abc', '1e9', '1.234,5', '--1', '1,23'])('el texto %j es inválido en México', (text) => {
    expect(field().commit(text)).toEqual({ kind: 'invalid' })
  })

  it('-0 emite 0', () => {
    const result = field().commit('-0')
    expect(result).toEqual({ kind: 'ok', value: 0, clamped: false })
    expect(Object.is((result as { value: number }).value, 0)).toBe(true)
  })

  it('1,234.5 emite 1234.5 en México y 1.234,5 también en la región alemana', () => {
    expect(field().commit('1,234.5')).toEqual({ kind: 'ok', value: 1234.5, clamped: false })
    expect(field({ region: 'test-de' }).commit('1.234,5')).toEqual({ kind: 'ok', value: 1234.5, clamped: false })
  })

  it('escribir 150 con máximo 100 da 100 recortado', () => {
    expect(field({ max: 100 }).commit('150')).toEqual({ kind: 'ok', value: 100, clamped: true })
  })

  it('escribir por debajo del mínimo da el mínimo recortado', () => {
    expect(field({ min: 5 }).commit('1')).toEqual({ kind: 'ok', value: 5, clamped: true })
  })

  it('un valor justo en el límite no cuenta como recortado', () => {
    expect(field({ min: 0, max: 100 }).commit('100')).toEqual({ kind: 'ok', value: 100, clamped: false })
    expect(field({ min: 0, max: 100 }).commit('0')).toEqual({ kind: 'ok', value: 0, clamped: false })
  })

  it('con mínimo mayor que máximo gana el mínimo', () => {
    expect(field({ min: 10, max: 5 }).commit('7')).toEqual({ kind: 'ok', value: 10, clamped: true })
  })

  it('la precisión redondea lo tecleado', () => {
    expect(field({ precision: 2 }).commit('1.2345')).toEqual({ kind: 'ok', value: 1.23, clamped: false })
    expect(field({ precision: 0 }).commit('2.5')).toEqual({ kind: 'ok', value: 3, clamped: false })
  })

  it('sin precisión lo tecleado conserva todos sus decimales', () => {
    expect(field().commit('1.23456789')).toEqual({ kind: 'ok', value: 1.23456789, clamped: false })
  })

  it('lo tecleado no se ajusta al paso', () => {
    expect(field({ step: 5 }).commit('7')).toEqual({ kind: 'ok', value: 7, clamped: false })
  })

  it('el signo solo se descarta en moneda sin negativos, no en números', () => {
    expect(field({ allowNegative: false }).commit('-3')).toEqual({ kind: 'ok', value: -3, clamped: false })
  })

  it('dar un paso y recortar usan el paso, la precisión y los límites', () => {
    const f = field({ step: 0.1, min: 0, max: 1 })
    expect(f.stepFrom(0.2, 1)).toBe(0.3)
    expect(f.stepFrom(0.95, 1)).toBe(1)
    expect(f.stepFrom(0, -1)).toBe(0)
    expect(f.clamp(5)).toBe(1)
    expect(field({ step: 0, precision: 0 }).stepFrom(2.4, 1)).toBe(3)
  })
})

describe('useNumericEditor foco, solo lectura y avisos', () => {
  const build = (initial: number | null, spec: Partial<NumericSpec> = {}, ui: Partial<NumericUi> = {}) => {
    const model = ref<number | null>(initial)
    const emitted: (number | null)[] = []
    const api = useNumericEditor(
      () => ({ kind: 'number', region: 'mx', ...spec }),
      () => model.value,
      (value) => emitted.push(value),
      {
        i18n: createI18n(),
        describeId: 'desc',
        error: () => undefined,
        hint: () => undefined,
        editable: () => true,
        ...ui,
      },
    )
    return { ...api, emitted }
  }

  it('enfocar y desenfocar sin escribir no cambia el modelo aunque la precisión lo redondearía', () => {
    const e = build(1.23456, { precision: 2 })
    e.onFocus()
    expect(e.text.value).toBe('1.23')
    e.onBlur()
    expect(e.emitted).toEqual([])
  })

  it('enfocar y desenfocar sin escribir tampoco emite con moneda ni vaciando nada', () => {
    const e = build(1234.567, { kind: 'currency' })
    e.onFocus()
    e.onBlur()
    expect(e.emitted).toEqual([])
    const empty = build(null)
    empty.onFocus()
    empty.onBlur()
    expect(empty.emitted).toEqual([])
  })

  it('en solo lectura escribir y confirmar no emite y las teclas no actúan', () => {
    const e = build(5, {}, { editable: () => false })
    e.onFocus()
    e.onInputEvent({ target: { value: '9' } } as unknown as Event)
    e.onBlur()
    e.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }))
    e.onWheel(new WheelEvent('wheel', { deltaY: -100, cancelable: true }), true)
    expect(e.emitted).toEqual([])
    expect(e.text.value).toBe('5')
  })

  it('al enfocar el texto pasa a edición y al salir vuelve al formato', () => {
    const e = build(1234567.5)
    expect(e.text.value).toBe('1,234,567.5')
    e.onFocus()
    expect(e.text.value).toBe('1234567.5')
    e.onBlur()
    expect(e.text.value).toBe('1,234,567.5')
  })

  it('el aviso de error externo gana y el texto inválido avisa del diccionario', () => {
    const e = build(5, {}, { error: () => 'Externo' })
    expect(e.messageText.value).toBe('Externo')
    const f = build(5)
    f.onInput('abc')
    f.commit()
    expect(f.messageText.value).toBe('Escribe un número válido.')
  })

  it('el aviso de rango usa el formato de los límites o el personalizado', () => {
    const e = build(5, { min: 0, max: 10 })
    e.onInput('50')
    e.commit()
    expect(e.messageText.value).toBe('El valor debe estar entre 0 y 10.')
    const f = build(5, { min: 0, max: 10 }, { formatBound: (bound) => `${bound} %` })
    f.onInput('50')
    f.commit()
    expect(f.messageText.value).toBe('El valor debe estar entre 0 % y 10 %.')
  })

  it('describedBy une el id extra y el del mensaje o la ayuda, y es nulo sin nada', () => {
    expect(build(5).describedBy.value).toBeUndefined()
    expect(build(5, {}, { hint: () => 'Ayuda' }).describedBy.value).toBe('desc')
    expect(build(5, {}, { hint: () => 'Ayuda', extraDescribe: 'sufijo' }).describedBy.value).toBe('sufijo desc')
    expect(build(5, {}, { extraDescribe: 'sufijo' }).describedBy.value).toBe('sufijo')
  })

  it('aria declara límites, valor y validez como un spinbutton', () => {
    const e = build(5, { min: 0, max: 10 })
    expect(e.aria.value).toEqual({ 'aria-valuemin': 0, 'aria-valuemax': 10, 'aria-valuenow': 5, 'aria-invalid': undefined, 'aria-describedby': undefined })
    e.onInput('abc')
    e.commit()
    expect(e.aria.value['aria-invalid']).toBe('true')
    expect(build(null).aria.value['aria-valuenow']).toBeUndefined()
  })
})

describe('useNumericEditor', () => {
  function editor(spec: Partial<NumericSpec> = {}, initial: number | null = null, ui: Partial<NumericUi> = {}) {
    const model = ref<number | null>(initial)
    const emitted: (number | null)[] = []
    const api = useNumericEditor(
      () => ({ kind: 'number', region: 'mx', ...spec }),
      () => model.value,
      (value) => {
        emitted.push(value)
        model.value = value
      },
      { i18n: createI18n(), describeId: 'desc', error: () => undefined, hint: () => undefined, editable: () => true, ...ui },
    )
    return { ...api, model, emitted }
  }
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true })
    return event
  }

  it.each([Number.NaN, Number.POSITIVE_INFINITY, undefined])('un modelo %s se trata como vacío', (value) => {
    const e = useNumericEditor(
      () => ({ kind: 'number' }),
      () => value as number,
      () => undefined,
    )
    expect(e.value.value).toBeNull()
    expect(e.text.value).toBe('')
  })

  it('texto inválido se rechaza al confirmar, restaura el último valor y avisa', () => {
    const e = editor({}, 5)
    e.onFocus()
    e.onInput('abc')
    e.commit()
    expect(e.emitted).toEqual([])
    expect(e.message.value).toBe('invalid')
    expect(e.text.value).toBe('5')
  })

  it('escribir de nuevo limpia el aviso', () => {
    const e = editor({}, 5)
    e.onFocus()
    e.onInput('abc')
    e.commit()
    e.onFocus()
    e.onInput('6')
    expect(e.message.value).toBeNull()
  })

  it('vacío emite null una vez y no repite si ya era null', () => {
    const e = editor({}, 5)
    e.onFocus()
    e.onInput('')
    e.commit()
    expect(e.emitted).toEqual([null])
    e.onFocus()
    e.onInput('  ')
    e.commit()
    expect(e.emitted).toEqual([null])
    expect(e.message.value).toBeNull()
  })

  it('confirmar un valor igual al actual no emite', () => {
    const e = editor({}, 5)
    e.onFocus()
    e.onInput('5')
    e.commit()
    expect(e.emitted).toEqual([])
  })

  it('confirmar sin haber enfocado ni escrito no hace nada', () => {
    const e = editor({}, 5)
    e.commit()
    expect(e.emitted).toEqual([])
    expect(e.message.value).toBeNull()
  })

  it('escribir fuera de rango emite el límite y avisa de rango', () => {
    const e = editor({ min: 0, max: 100 }, 20)
    e.onFocus()
    e.onInput('150')
    e.commit()
    expect(e.emitted).toEqual([100])
    expect(e.message.value).toBe('range')
  })

  it('recortar a un valor que ya era el actual avisa aunque no emita', () => {
    const e = editor({ min: 0, max: 100 }, 100)
    e.onFocus()
    e.onInput('150')
    e.commit()
    expect(e.emitted).toEqual([])
    expect(e.message.value).toBe('range')
  })

  it('un valor válido tras un aviso lo limpia', () => {
    const e = editor({ min: 0, max: 100 }, 20)
    e.onFocus()
    e.onInput('150')
    e.commit()
    e.onFocus()
    e.onInput('50')
    e.commit()
    expect(e.message.value).toBeNull()
    expect(e.emitted).toEqual([100, 50])
  })

  it('al enfocar muestra el número sin separador de miles y al salir lo agrupa', () => {
    const e = editor({}, 1234567.5)
    expect(e.text.value).toBe('1,234,567.5')
    e.onFocus()
    expect(e.text.value).toBe('1234567.5')
    e.onBlur()
    expect(e.text.value).toBe('1,234,567.5')
  })

  it('al enfocar con modelo vacío el borrador queda vacío', () => {
    const e = editor()
    e.onFocus()
    expect(e.text.value).toBe('')
  })

  it('con min 0, max 3 y paso 1 tres incrementos llegan a 3 y el cuarto no cambia', () => {
    const e = editor({ min: 0, max: 3, step: 1 }, 0)
    e.stepBy(1)
    e.stepBy(1)
    expect(e.atMax.value).toBe(false)
    e.stepBy(1)
    expect(e.atMax.value).toBe(true)
    e.stepBy(1)
    expect(e.emitted).toEqual([1, 2, 3])
  })

  it('los límites inferior y superior se detectan solo con valor', () => {
    const e = editor({ min: 0, max: 3 }, 0)
    expect(e.atMin.value).toBe(true)
    expect(e.atMax.value).toBe(false)
    e.model.value = null
    expect(e.atMin.value).toBe(false)
    expect(e.atMax.value).toBe(false)
    expect(editor({}, 5).atMin.value).toBe(false)
    expect(editor({}, 5).atMax.value).toBe(false)
  })

  it('desde vacío el primer incremento parte de cero y respeta el mínimo', () => {
    const e = editor({ min: 5, step: 1 })
    e.stepBy(1)
    expect(e.emitted).toEqual([5])
    const f = editor({ step: 2 })
    f.stepBy(-1)
    expect(f.emitted).toEqual([-2])
  })

  it('un paso de cero, negativo o inválido suma uno', () => {
    for (const step of [0, -4, Number.NaN]) {
      const e = editor({ step }, 10)
      e.stepBy(1)
      expect(e.emitted).toEqual([11])
    }
  })

  it('los pasos decimales no arrastran error de coma flotante', () => {
    const e = editor({ step: 0.1 }, 0.2)
    e.stepBy(1)
    expect(e.emitted).toEqual([0.3])
  })

  it('el porcentaje con paso 0.5 desde 10 da 10.5', () => {
    const e = editor({ kind: 'percent', min: 0, max: 100, step: 0.5 }, 10)
    e.stepBy(1)
    expect(e.emitted).toEqual([10.5])
  })

  it('con borrador toma lo tecleado como base y lo reescribe', () => {
    const e = editor({ step: 1 }, 5)
    e.onFocus()
    e.onInput('20')
    e.stepBy(1)
    expect(e.emitted).toEqual([21])
    expect(e.text.value).toBe('21')
  })

  it('con un borrador inválido parte del valor actual', () => {
    const e = editor({ step: 1 }, 5)
    e.onFocus()
    e.onInput('abc')
    e.stepBy(1)
    expect(e.emitted).toEqual([6])
  })

  it('un paso limpia el aviso y sin borrador no deja texto de edición', () => {
    const e = editor({ min: 0, max: 10 }, 5)
    e.onFocus()
    e.onInput('99')
    e.commit()
    expect(e.message.value).toBe('range')
    e.stepBy(-1)
    expect(e.message.value).toBeNull()
    expect(e.text.value).toBe('9')
  })

  it('ArrowUp y ArrowDown cancelan la página y mueven; Enter confirma; otras teclas no hacen nada', () => {
    const e = editor({ step: 1 }, 5)
    const up = press('ArrowUp')
    e.onKeydown(up)
    expect(up.defaultPrevented).toBe(true)
    const down = press('ArrowDown')
    e.onKeydown(down)
    expect(down.defaultPrevented).toBe(true)
    expect(e.emitted).toEqual([6, 5])
    e.onFocus()
    e.onInput('9')
    const enter = press('Enter')
    e.onKeydown(enter)
    expect(enter.defaultPrevented).toBe(false)
    expect(e.emitted).toEqual([6, 5, 9])
    const other = press('a')
    e.onKeydown(other)
    expect(other.defaultPrevented).toBe(false)
    expect(e.emitted).toEqual([6, 5, 9])
  })

  it('la rueda solo actúa con foco y con desplazamiento', () => {
    const e = editor({ step: 1 }, 5)
    const wheel = (deltaY: number) => new WheelEvent('wheel', { deltaY, cancelable: true })
    const blurred = wheel(-100)
    e.onWheel(blurred, false)
    expect(blurred.defaultPrevented).toBe(false)
    const still = wheel(0)
    e.onWheel(still, true)
    expect(still.defaultPrevented).toBe(false)
    expect(e.emitted).toEqual([])
    const up = wheel(-100)
    e.onWheel(up, true)
    expect(up.defaultPrevented).toBe(true)
    e.onWheel(wheel(100), true)
    expect(e.emitted).toEqual([6, 5])
  })

  it('en moneda al enfocar edita el número sin símbolo y al salir reformatea', () => {
    const e = editor({ kind: 'currency' }, -1234.5)
    expect(e.text.value).toBe('-$1,234.50')
    e.onFocus()
    expect(e.text.value).toBe('-1234.5')
    e.onInput('2500')
    e.onBlur()
    expect(e.text.value).toBe('$2,500.00')
    expect(e.emitted).toEqual([2500])
  })
})
