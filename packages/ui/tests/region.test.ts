import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp } from 'vue'
import { isMainThread } from 'node:worker_threads'

let region: typeof import('../src/utils/region')
let i18n: typeof import('../src/utils/i18n')

beforeEach(async () => {
  vi.resetModules()
  region = await import('../src/utils/region')
  i18n = await import('../src/utils/i18n')
})

afterEach(() => {
  vi.restoreAllMocks()
})

const silence = () => vi.spyOn(console, 'warn').mockImplementation(() => {})
const spaces = (text: string) => text.replace(/\s/g, ' ')
const long = { day: 'numeric', month: 'long', year: 'numeric' } as const
const valid = { id: 'co', locale: 'es-CO', currency: 'COP', firstDayOfWeek: 1 as const }
const definitions = {
  mx: { id: 'mx', locale: 'es-MX', currency: 'MXN', firstDayOfWeek: 1, phoneMask: '###-###-####', postalMask: '#####', hourCycle: 'h23' },
  us: { id: 'us', locale: 'en-US', currency: 'USD', firstDayOfWeek: 0, phoneMask: '(###) ###-####', postalMask: '#####', hourCycle: 'h12' },
  ca: { id: 'ca', locale: 'en-CA', currency: 'CAD', firstDayOfWeek: 0, phoneMask: '(###) ###-####', postalMask: 'A#A #A#', hourCycle: 'h12' },
}
const unknown = (id: string) => {
  const warn = silence()
  const resolved = region.useRegion(id).id
  const warned = warn.mock.calls.length
  warn.mockRestore()
  return resolved === 'mx' && warned === 1
}

describe('regiones base y región desconocida', () => {
  it.each(['xx', '', 'MX', ' us', '__proto__', 'toString', 'constructor', 'hasOwnProperty'])('el id desconocido %j cae a México y lo avisa', (id) => {
    const warn = silence()
    expect(region.useRegion(id)).toEqual(definitions.mx)
    expect(warn.mock.calls).toEqual([[`Región desconocida: «${id}». Se usa «mx».`]])
  })

  it('avisa una sola vez por id aunque se consulte y se fije muchas veces', () => {
    const warn = silence()
    for (let round = 0; round < 5; round++) {
      region.useRegion('xx')
      region.setRegion('xx')
      region.formatNumber(1, undefined, { region: 'xx' })
    }
    region.useRegion('yy')
    expect(warn.mock.calls.map(([text]) => String(text).includes('xx'))).toEqual([true, false])
  })

  it('fijar una región desconocida desde otra válida vuelve a México', () => {
    silence()
    region.setRegion('us')
    region.setRegion('zz')
    expect(region.regionState.active).toBe('mx')
  })

  it.each([null, 42])('fijar el valor fuera de tipo %j vuelve a México sin lanzar', (value) => {
    silence()
    region.setRegion('us')
    region.setRegion(value as never)
    expect(region.regionState.active).toBe('mx')
  })

  it('una región activa corrompida desde fuera se resuelve como México', () => {
    const warn = silence()
    region.regionState.active = 'basura'
    expect(region.useRegion().id).toBe('mx')
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('una definición devuelta no se puede alterar para contaminar a los demás', () => {
    expect(() => {
      region.useRegion('mx').currency = 'USD'
    }).toThrow(TypeError)
    expect(region.useRegion('mx').currency).toBe('MXN')
  })

  it('una consulta explícita no cambia la región activa', () => {
    region.setRegion('ca')
    expect([region.useRegion('us').id, region.useRegion().id, region.regionState.active]).toEqual(['us', 'ca', 'ca'])
  })

  it('sin tocar nada México es la activa y las tres regiones base están definidas', () => {
    const warn = silence()
    expect(region.regionState.active).toBe('mx')
    expect([region.useRegion(), region.useRegion('us'), region.useRegion('ca')]).toEqual([definitions.mx, definitions.us, definitions.ca])
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('registerRegion', () => {
  it.each<[string, unknown, RegExp]>([
    ['sin id', { ...valid, id: undefined }, /Falta el id/],
    ['con id vacío', { ...valid, id: '' }, /Falta el id/],
    ['con id numérico', { ...valid, id: 7 }, /Falta el id/],
    ['nula', null, /Falta el id/],
    ['indefinida', undefined, /Falta el id/],
    ['vacía', {}, /Falta el id/],
    ['sin locale', { ...valid, locale: undefined }, /Locale no válido en la región «co»/],
    ['con locale inexistente', { ...valid, locale: 'zz-ZZ' }, /Locale no válido/],
    ['con locale mal formado', { ...valid, locale: 'es_CO' }, /Locale no válido/],
    ['con locale en blanco', { ...valid, locale: ' ' }, /Locale no válido/],
    ['con locale en arreglo', { ...valid, locale: ['es-CO'] }, /Locale no válido/],
    ['sin moneda', { ...valid, currency: undefined }, /Moneda no válida en la región «co»/],
    ['con moneda desconocida', { ...valid, currency: 'ZZZ' }, /Moneda no válida/],
    ['con moneda en minúsculas', { ...valid, currency: 'cop' }, /Moneda no válida/],
    ['sin primer día', { ...valid, firstDayOfWeek: undefined }, /Primer día de la semana no válido en la región «co»/],
    ['con primer día 2', { ...valid, firstDayOfWeek: 2 }, /Primer día/],
    ['con primer día negativo', { ...valid, firstDayOfWeek: -1 }, /Primer día/],
    ['con primer día en texto', { ...valid, firstDayOfWeek: '1' }, /Primer día/],
    ['con primer día NaN', { ...valid, firstDayOfWeek: Number.NaN }, /Primer día/],
  ])('rechaza una región %s y no la registra', (_, entry, message) => {
    expect(() => region.registerRegion(entry as never)).toThrow(message)
    expect(unknown('co')).toBe(true)
  })

  it.each(['mx', 'us', 'ca'])('no permite sustituir la región base %s', (id) => {
    expect(() => region.registerRegion({ ...valid, id })).toThrow(`Región ya registrada: «${id}»`)
    expect(region.useRegion(id)).toEqual(definitions[id as keyof typeof definitions])
  })

  it('no permite registrar dos veces el mismo id y conserva el primero', () => {
    region.registerRegion(valid)
    expect(() => region.registerRegion({ ...valid, currency: 'USD' })).toThrow(/ya registrada/)
    expect(region.useRegion('co').currency).toBe('COP')
  })

  it('el id __proto__ es un dato más y no contamina los objetos', () => {
    region.registerRegion({ ...valid, id: '__proto__' })
    expect(region.useRegion('__proto__').currency).toBe('COP')
    expect(({} as Record<string, unknown>).currency).toBeUndefined()
  })

  it('cambiar el objeto original después no altera la región registrada, y los campos ajenos se descartan', () => {
    const source = { ...valid, extra: 'x' }
    region.registerRegion(source)
    source.currency = 'USD'
    expect(region.useRegion('co')).toStrictEqual({ ...valid, phoneMask: undefined, postalMask: undefined })
    expect(() => {
      region.useRegion('co').firstDayOfWeek = 0
    }).toThrow(TypeError)
  })

  it('un id que ya había caído a México funciona en cuanto se registra', () => {
    silence()
    region.setRegion('co')
    region.registerRegion(valid)
    region.setRegion('co')
    expect(region.regionState.active).toBe('co')
  })

  it('registra una región con sus máscaras y la deja disponible', () => {
    region.registerRegion({ ...valid, phoneMask: '### ### ####', postalMask: '######' })
    expect(region.useRegion('co')).toEqual({ ...valid, phoneMask: '### ### ####', postalMask: '######' })
  })
})

describe('loadRegions', () => {
  it.each(['', '{', '[', "[{'id':'co'}]", 'undefined', '[1,]'])('con el texto JSON inválido %j lanza SyntaxError', (text) => {
    expect(() => region.loadRegions(text)).toThrow(SyntaxError)
  })

  it.each<[string, unknown]>([
    ['un objeto en texto', JSON.stringify(valid)],
    ['null en texto', 'null'],
    ['un número en texto', '42'],
    ['una cadena en texto', '"co"'],
    ['un objeto', valid],
    ['null', null],
    ['indefinido', undefined],
  ])('rechaza %s porque no es un arreglo', (_, config) => {
    expect(() => region.loadRegions(config as never)).toThrow('La configuración de regiones debe ser un arreglo')
  })

  it.each<[string, unknown[]]>([
    ['una entrada parcial al final', [valid, { id: 'pe', locale: 'es-PE' }]],
    ['una entrada nula', [valid, null]],
    ['un hueco', Object.assign(new Array(2), { 0: valid })],
    ['un duplicado dentro del lote', [valid, { ...valid }]],
    ['un duplicado de una base', [valid, { ...valid, id: 'mx' }]],
  ])('es atómico ante %s', (_, config) => {
    expect(() => region.loadRegions(config as never)).toThrow(Error)
    expect(unknown('co')).toBe(true)
  })

  it('una carga repetida falla sin duplicar', () => {
    region.loadRegions([valid])
    expect(() => region.loadRegions([{ ...valid, id: 'pe', locale: 'es-PE', currency: 'PEN' }, valid])).toThrow(/ya registrada: «co»/)
    expect(unknown('pe')).toBe(true)
  })

  it('una clave __proto__ en el JSON no aporta campos ni contamina', () => {
    expect(() => region.loadRegions(`[{"__proto__": ${JSON.stringify(valid)}}]`)).toThrow(/Falta el id/)
    region.loadRegions(`[{"id":"co","locale":"es-CO","currency":"COP","firstDayOfWeek":1,"__proto__":{"polluted":true}}]`)
    expect(Object.getPrototypeOf(region.useRegion('co'))).toBe(Object.prototype)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('una lista vacía no cambia nada', () => {
    region.loadRegions('[]')
    expect(region.regionState.active).toBe('mx')
  })

  it.each([
    ['texto', JSON.stringify([valid])],
    ['arreglo', [valid]],
  ])('carga la configuración recibida como %s', (_, config) => {
    region.loadRegions(config)
    expect(region.formatMoney(1234567.8, undefined, { region: 'co' })).toMatch(/^\$\s1\.234\.568$/)
  })
})

describe('formatDate en japonés', () => {
  it('con palabras usa el mes en japonés y sin ellas conserva el orden de la región', () => {
    expect(region.formatDate('2026-11-20', { month: 'long' }, { region: 'mx', lang: 'ja' })).toBe('11月')
    expect(region.formatDate('2026-11-20', {}, { region: 'mx', lang: 'ja' })).toBe('20/11/2026')
  })
})

describe('formatDate', () => {
  it.each<[string, Date | string | number]>([
    ['cadena vacía', ''],
    ['texto', 'mañana'],
    ['29 de febrero de un año no bisiesto', '2026-02-29'],
    ['29 de febrero de un año secular', '1900-02-29'],
    ['30 de febrero bisiesto', '2028-02-30'],
    ['31 de abril', '2026-04-31'],
    ['mes 13', '2026-13-01'],
    ['mes 0', '2026-00-10'],
    ['día 0', '2026-01-00'],
    ['día 32', '2026-01-32'],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['-Infinity', Number.NEGATIVE_INFINITY],
    ['fuera del rango de Date', 8.64e15 + 1],
    ['un Date inválido', new Date('x')],
  ])('devuelve cadena vacía con %s', (_, value) => {
    expect([region.formatDate(value), region.formatDate(value, long)]).toEqual(['', ''])
  })

  it.each([
    ['2028-02-29', '29/2/2028'],
    ['2000-02-29', '29/2/2000'],
    ['2026-12-31', '31/12/2026'],
    ['2027-01-01', '1/1/2027'],
    ['2026-11-20', '20/11/2026'],
  ])('la cadena %s conserva su día', (value, expected) => {
    expect(region.formatDate(value)).toBe(expected)
  })

  it('una cadena YYYY-MM-DD se interpreta a mediodía local', () => {
    expect(region.formatDate('2026-11-20', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })).toBe('12:00')
  })

  it.each([
    ['mx', /^15:05$/],
    ['us', /^03:05\sPM$/],
  ])('en %s aplica el ciclo horario de la región', (id, expected) => {
    expect(region.formatDate('2026-11-20T15:05:00', { hour: '2-digit', minute: '2-digit' }, { region: id })).toMatch(expected)
    expect(region.formatDate('2026-11-20T15:05:00', { timeStyle: 'short' }, { region: id })).toMatch(id === 'mx' ? /^15:05$/ : /^3:05\sPM$/)
  })

  it.each<[Intl.DateTimeFormatOptions]>([[{ hourCycle: 'h12' }], [{ hour12: true }]])('la opción explícita %j prevalece sobre la región', (option) => {
    expect(region.formatDate('2026-11-20T15:05:00', { hour: 'numeric', ...option }, { region: 'mx' })).toMatch(/^3\D/)
  })

  it('una cadena con hora conserva su hora', () => {
    expect(region.formatDate('2026-11-20T08:05:00', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })).toBe('08:05')
  })

  it.each([
    ['12026-11-20', '20/11/12026'],
    ['x2026-11-20', ''],
    ['2026-11-20 ', '20/11/2026'],
    ['+002026-11-20T12:00:00', '20/11/2026'],
  ])('el texto %j que no es exactamente YYYY-MM-DD se delega en Date', (value, expected) => {
    expect(region.formatDate(value)).toBe(expected)
  })

  it('la marca de tiempo 0 es una fecha válida', () => {
    expect(region.formatDate(0, { timeZone: 'UTC' })).toBe('1/1/1970')
  })

  it('no modifica la fecha recibida', () => {
    const date = new Date(2026, 10, 20, 23, 59)
    region.formatDate(date, long)
    expect(date.getTime()).toBe(new Date(2026, 10, 20, 23, 59).getTime())
  })

  it.each([
    ['mx', '20/11/2026'],
    ['us', '11/20/2026'],
    ['ca', '2026-11-20'],
  ])('sin partes textuales %s usa su propio orden, sea cual sea el idioma', (id, expected) => {
    expect([region.formatDate('2026-11-20', {}, { region: id, lang: 'es' }), region.formatDate('2026-11-20', {}, { region: id, lang: 'en' })]).toEqual([
      expected,
      expected,
    ])
  })

  it.each<[Intl.DateTimeFormatOptions, string]>([
    [{ month: '2-digit', day: '2-digit', year: 'numeric' }, '11/20/2026'],
    [{ month: 'numeric', day: 'numeric' }, '11/20'],
    [{ dateStyle: 'short' }, '11/20/26'],
  ])('las opciones numéricas %j no cambian el orden de la región', (options, expected) => {
    expect(region.formatDate('2026-11-20', options, { region: 'us', lang: 'es' })).toBe(expected)
  })

  it.each<[Intl.DateTimeFormatOptions, string]>([
    [{ month: 'long' }, 'noviembre'],
    [{ month: 'short' }, 'nov'],
    [{ month: 'narrow' }, 'N'],
    [{ weekday: 'long' }, 'viernes'],
    [{ weekday: 'narrow' }, 'V'],
    [{ dateStyle: 'long' }, '20 de noviembre de 2026'],
    [{ dateStyle: 'full' }, 'viernes, 20 de noviembre de 2026'],
    [{ dateStyle: 'medium' }, '20 nov 2026'],
  ])('las opciones textuales %j toman las palabras del idioma', (options, expected) => {
    expect(region.formatDate('2026-11-20', options, { region: 'us', lang: 'es' })).toBe(expected)
  })

  it('el mes estrecho toma la inicial del idioma, no la de la región', () => {
    expect(region.formatDate('2026-01-15', { month: 'narrow' }, { region: 'us', lang: 'es' })).toBe('E')
  })

  it.each([
    ['us', 'en', 'November 20, 2026'],
    ['us', 'es', '20 de noviembre de 2026'],
    ['mx', 'es', '20 de noviembre de 2026'],
    ['mx', 'en', 'November 20, 2026'],
    ['ca', 'en', 'November 20, 2026'],
  ] as const)('en %s con idioma %s la fecha larga es %s', (id, lang, expected) => {
    expect(region.formatDate('2026-11-20', long, { region: id, lang })).toBe(expected)
  })

  it('si el idioma coincide conserva las extensiones del locale de la región, y si no, usa idioma y país', () => {
    region.registerRegion({ ...valid, id: 'bud', locale: 'es-MX-u-ca-buddhist' })
    expect(region.formatDate('2026-11-20', { month: 'long', year: 'numeric' }, { region: 'bud', lang: 'es' })).toContain('2569')
    expect(region.formatDate('2026-11-20', { month: 'long', year: 'numeric' }, { region: 'bud', lang: 'en' })).toBe('November 2026')
  })

  it.each([
    ['en', 'November 2026'],
    ['es', 'noviembre de 2026'],
  ] as const)('un locale sin país formatea palabras en %s sin lanzar', (lang, expected) => {
    region.registerRegion({ ...valid, id: 'fr', locale: 'fr', currency: 'EUR' })
    expect(region.formatDate('2026-11-20', { month: 'long', year: 'numeric' }, { region: 'fr', lang })).toBe(expected)
  })

  it('con un idioma distinto toma el país de la región', () => {
    region.registerRegion({ ...valid, id: 'gb', locale: 'fr-GB', currency: 'GBP' })
    expect(region.formatDate('2026-11-20', long, { region: 'gb', lang: 'en' })).toBe('20 November 2026')
  })

  it('sin lang sigue el idioma global y es reactivo a idioma y región', () => {
    const text = computed(() => region.formatDate('2026-11-20', long))
    const seen = [text.value]
    i18n.setLocale('en')
    seen.push(text.value)
    region.setRegion('us')
    i18n.setLocale('es')
    seen.push(text.value, region.formatDate('2026-11-20'))
    expect(seen).toEqual(['20 de noviembre de 2026', 'November 20, 2026', '20 de noviembre de 2026', '11/20/2026'])
  })

  it('una instancia de textos inyectada no sustituye al idioma global como predeterminado', () => {
    const app = createApp({ render: () => null })
    app.provide(i18n.NEBULA_I18N, i18n.createI18n({ locale: 'en' }))
    expect(app.runWithContext(() => region.formatDate('2026-11-20', long))).toBe('20 de noviembre de 2026')
  })

  it('una región desconocida en el contexto formatea como México aunque la activa sea otra', () => {
    silence()
    region.setRegion('us')
    expect(region.formatDate('2026-11-20', {}, { region: 'xx' })).toBe('20/11/2026')
  })
})

describe.skipIf(!isMainThread)('formatDate en distintas zonas horarias', () => {
  const original = process.env.TZ

  afterEach(() => {
    if (original === undefined) delete process.env.TZ
    else process.env.TZ = original
  })

  it.each([
    ['Etc/GMT+12', '31/12/2025'],
    ['America/Mexico_City', '31/12/2025'],
    ['UTC', '1/1/2026'],
    ['Pacific/Kiritimati', '1/1/2026'],
  ])('en %s la cadena de solo fecha no se desplaza aunque un instante sí', (zone, instant) => {
    process.env.TZ = zone
    expect(region.formatDate(new Date('2026-01-01T00:30:00Z'))).toBe(instant)
    expect([region.formatDate('2026-01-01'), region.formatDate('2026-12-31'), region.formatDate('2028-02-29'), region.formatDate('2026-02-29')]).toEqual([
      '1/1/2026',
      '31/12/2026',
      '29/2/2028',
      '',
    ])
  })
})

describe('formatNumber y formatMoney', () => {
  it.each([
    [Number.NaN, 'NaN'],
    [Number.POSITIVE_INFINITY, '∞'],
    [Number.NEGATIVE_INFINITY, '-∞'],
    [-0, '-0'],
    [1e21, '1,000,000,000,000,000,000,000'],
    [Number.MAX_SAFE_INTEGER, '9,007,199,254,740,991'],
    [1234567.891, '1,234,567.891'],
  ])('el número límite %s se formatea como %s', (value, expected) => {
    expect(region.formatNumber(value)).toBe(expected)
  })

  it.each([
    [Number.NaN, '$NaN'],
    [Number.POSITIVE_INFINITY, '$∞'],
    [-0, '-$0.00'],
    [1e21, '$1,000,000,000,000,000,000,000.00'],
    [1234.5, '$1,234.50'],
  ])('el importe límite %s se formatea como %s', (value, expected) => {
    expect(region.formatMoney(value)).toBe(expected)
  })

  it.each([
    ['mx', 'MXN'],
    ['us', 'USD'],
    ['ca', 'CAD'],
  ])('en %s la moneda es %s aunque las opciones pidan otra', (id, code) => {
    const options = { currency: 'EUR', style: 'decimal', currencyDisplay: 'code' } as const
    expect(spaces(region.formatMoney(1234.5, options, { region: id }))).toBe(`${code} 1,234.50`)
  })

  it('las opciones no se modifican', () => {
    const options: Intl.NumberFormatOptions = { maximumFractionDigits: 0 }
    expect(region.formatMoney(1234.5, options)).toBe('$1,235')
    expect(options).toEqual({ maximumFractionDigits: 0 })
  })

  it('el porcentaje recibe una fracción y las unidades usan Intl', () => {
    expect(spaces(region.formatNumber(0.5, { style: 'percent' }, { region: 'us' }))).toBe('50%')
    expect(region.formatNumber(1.5, { style: 'unit', unit: 'megabyte' }, { region: 'us' })).toBe('1.5 MB')
  })

  it('los números usan el locale de la región y no el idioma', () => {
    region.registerRegion(valid)
    i18n.setLocale('en')
    expect(region.formatNumber(1234567.5, undefined, { region: 'co', lang: 'en' })).toBe('1.234.567,5')
  })

  it('siguen a la región activa', () => {
    region.registerRegion(valid)
    region.setRegion('co')
    expect([region.formatNumber(1234.5), spaces(region.formatMoney(1234567.8))]).toEqual(['1.234,5', '$ 1.234.568'])
  })
})

describe('getNumberSeparators', () => {
  it('una región desconocida da los separadores de México', () => {
    silence()
    region.registerRegion(valid)
    region.setRegion('co')
    expect(region.getNumberSeparators('xx')).toEqual({ decimal: '.', group: ',' })
  })

  it('sin id sigue a la región activa', () => {
    region.registerRegion(valid)
    region.setRegion('co')
    expect(region.getNumberSeparators()).toEqual({ decimal: ',', group: '.' })
  })

  it('un locale con separadores de espacio los devuelve tal cual', () => {
    region.registerRegion({ ...valid, id: 'fr', locale: 'fr-FR', currency: 'EUR' })
    const { decimal, group } = region.getNumberSeparators('fr')
    expect([decimal, /^\s$/.test(group)]).toEqual([',', true])
  })

  it('da los separadores de la región pedida', () => {
    expect(region.getNumberSeparators('us')).toEqual({ decimal: '.', group: ',' })
  })
})

describe('API pública', () => {
  it('la librería exporta las mismas funciones y estado', async () => {
    const library = await import('../src/index')
    const names = [
      'regionState',
      'setRegion',
      'useRegion',
      'registerRegion',
      'loadRegions',
      'formatDate',
      'formatNumber',
      'formatMoney',
      'getNumberSeparators',
    ] as const
    expect(names.map((name) => library[name] === region[name])).toEqual(names.map(() => true))
  })
})

describe('formatSize', () => {
  it.each([
    [0, 'byte', 0],
    [1023, 'byte', 1023],
    [1024, 'kilobyte', 1],
    [1536, 'kilobyte', 1.5],
    [1048576, 'megabyte', 1],
    [1073741824, 'gigabyte', 1],
    [1099511627776, 'gigabyte', 1024],
  ])('%s bytes se escriben en %s', async (bytes, unit, value) => {
    const { formatNumber, formatSize } = await import('../src/utils/region')
    expect(formatSize(bytes)).toBe(formatNumber(value, { style: 'unit', unit, maximumFractionDigits: 1 }))
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, -10])('%s se trata como cero', async (bytes) => {
    const { formatSize } = await import('../src/utils/region')
    expect(formatSize(bytes)).toBe(formatSize(0))
  })

  it('respeta la región pedida', async () => {
    const { formatSize, registerRegion } = await import('../src/utils/region')
    registerRegion({ id: 'es-test', locale: 'es-ES', currency: 'EUR', firstDayOfWeek: 1 })
    expect(formatSize(1572864, { region: 'es-test' })).toBe('1,5 MB')
  })
})

describe('ciclo horario y porcentaje por región', () => {
  it.each([
    ['mx', 'h23'],
    ['us', 'h12'],
    ['ca', 'h12'],
  ])('%s usa %s', (id, cycle) => {
    expect(region.getHourCycle(id)).toBe(cycle)
  })

  it('una región sin ciclo declarado usa el de su locale y una con ciclo inválido se rechaza', () => {
    region.registerRegion({ id: 'de-h', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
    region.registerRegion({ id: 'ph-h', locale: 'en-PH', currency: 'PHP', firstDayOfWeek: 0 })
    region.registerRegion({ id: 'us-24', locale: 'en-US', currency: 'USD', firstDayOfWeek: 0, hourCycle: 'h23' })
    expect([region.getHourCycle('de-h'), region.getHourCycle('ph-h'), region.getHourCycle('us-24')]).toEqual(['h23', 'h12', 'h23'])
    expect(() => region.registerRegion({ id: 'mal-ciclo', locale: 'es-MX', currency: 'MXN', firstDayOfWeek: 1, hourCycle: 'h24' as never })).toThrow(
      'Ciclo horario no válido',
    )
  })

  it('el signo de porcentaje y su posición salen del locale', () => {
    region.registerRegion({ id: 'tr-p', locale: 'tr-TR', currency: 'TRY', firstDayOfWeek: 1 })
    expect(region.getPercentAffix('mx')).toEqual({ symbol: '%', leading: false })
    expect(region.getPercentAffix('tr-p')).toEqual({ symbol: '%', leading: true })
  })
})
