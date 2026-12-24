import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { computed, createApp, defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'

type Service = typeof import('../src/utils/i18n')

let i18n: Service

beforeEach(async () => {
  vi.resetModules()
  i18n = await import('../src/utils/i18n')
})

const dictionariesOf = async () => ({
  es: (await import('../src/utils/i18n/es')).es,
  en: (await import('../src/utils/i18n/en')).en,
})
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
const resolveInside = (provide: Record<symbol, unknown> = {}) => {
  let found: unknown
  const Probe = defineComponent({
    setup() {
      found = i18n.useI18n()
      return () => h('i')
    },
  })
  mount(Probe, { global: { provide } }).unmount()
  return found
}

describe('t con claves desconocidas', () => {
  it('una clave inexistente devuelve la propia clave sin lanzar', () => {
    expect(i18n.useI18n().t('nebula.no.existe', { label: 'x' })).toBe('nebula.no.existe')
  })

  it.each(['toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf', '__v_raw', '__v_isReactive', ''])(
    'la clave heredada o interna %j no se resuelve desde el prototipo',
    (key) => {
      expect(i18n.createI18n({ locale: 'en' }).t(key)).toBe(key)
      expect(i18n.useI18n().t(key)).toBe(key)
    },
  )

  it('una traducción vacía se respeta y no se confunde con clave ausente', () => {
    i18n.extendDictionary('es', { 'erp.vacio': '' })
    expect(i18n.useI18n().t('erp.vacio')).toBe('')
  })

  it('una clave __proto__ aportada por JSON se guarda como texto sin alterar prototipos', () => {
    i18n.extendDictionary('es', JSON.parse('{"__proto__": "texto propio"}'))
    expect(i18n.useI18n().t('__proto__')).toBe('texto propio')
    expect(i18n.useI18n().t('toString')).toBe('toString')
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
  })
})

describe('interpolación de parámetros', () => {
  const translate = (text: string, params?: Record<string, string | number>) => i18n.createI18n({ dictionaries: { es: { 'erp.t': text } } }).t('erp.t', params)

  it('sin objeto de parámetros deja el marcador', () => {
    expect(translate('Quitar {label}')).toBe('Quitar {label}')
  })

  it('un parámetro ausente deja su marcador y reemplaza los presentes', () => {
    expect(translate('{a} y {b}', { a: 'uno', c: 'sobra' })).toBe('uno y {b}')
  })

  it('un parámetro repetido se reemplaza en todas sus apariciones', () => {
    expect(translate('{a}-{a}-{a}', { a: 'x' })).toBe('x-x-x')
  })

  it.each(['$&', '$1', '$$', "$'", '$`', '\\n', '<b>«"&»</b>'])('el valor %j se inserta literalmente', (value) => {
    expect(translate('[{a}]', { a: value })).toBe(`[${value}]`)
  })

  it('un valor con forma de marcador no se vuelve a expandir', () => {
    expect(translate('{a} {b}', { a: '{b}', b: '{a}' })).toBe('{b} {a}')
  })

  it('los marcadores con nombre de miembro heredado no leen el prototipo', () => {
    expect(translate('{toString} {constructor} {__proto__}', {})).toBe('{toString} {constructor} {__proto__}')
  })

  it.each([undefined, null])('un parámetro con valor %j cuenta como ausente', (value) => {
    expect(translate('n={n}', { n: value as never })).toBe('n={n}')
  })

  it.each([
    [0, 'n=0'],
    ['', 'n='],
  ])('el valor límite %j sí se inserta', (value, expected) => {
    expect(translate('n={n}', { n: value })).toBe(expected)
  })
})

describe('idioma activo', () => {
  it.each(['fr', 'EN', 'en-US', '', '__proto__', 'toString', null, undefined])('createI18n con el idioma %j cae a es', (locale) => {
    const instance = i18n.createI18n({ locale: locale as never })
    expect([instance.locale, instance.t('nebula.datepicker.today')]).toEqual(['es', 'Hoy'])
  })

  it.each(['fr', '', 'en-US', '__proto__', null])('setLocale con %j después de inglés vuelve a es', (locale) => {
    i18n.setLocale('en')
    i18n.setLocale(locale as never)
    expect([i18n.useI18n().locale, i18n.useI18n().t('nebula.datepicker.today')]).toEqual(['es', 'Hoy'])
  })

  it('una clave que falta en inglés se toma del español', () => {
    i18n.extendDictionary('es', { 'erp.solo': 'Solo español' })
    i18n.setLocale('en')
    expect(i18n.useI18n().t('erp.solo')).toBe('Solo español')
  })

  it('una clave que solo existe en inglés no aparece en español', () => {
    i18n.extendDictionary('en', { 'erp.only': 'Only English' })
    expect(i18n.useI18n().t('erp.only')).toBe('erp.only')
  })

  it('el idioma activo gana al español propio de la instancia', () => {
    const instance = i18n.createI18n({ locale: 'en', dictionaries: { es: { 'nebula.datepicker.today': 'Hoy propio' } } })
    expect(instance.t('nebula.datepicker.today')).toBe('Today')
  })

  it('setLocale no cambia el idioma de una instancia creada aparte', () => {
    const own = i18n.createI18n({ locale: 'es' })
    i18n.setLocale('en')
    expect([own.locale, own.t('nebula.datepicker.today')]).toEqual(['es', 'Hoy'])
  })
})

describe('idioma ja aportado por la aplicación', () => {
  it('un idioma desconocido sigue cayendo a es y ja se acepta', () => {
    expect([i18n.createI18n({ locale: 'JA' as never }).locale, i18n.createI18n({ locale: 'ja' }).locale]).toEqual(['es', 'ja'])
  })

  it('sin textos japoneses una clave cae al inglés', () => {
    expect(i18n.createI18n({ locale: 'ja' }).t('nebula.datepicker.today')).toBe('Today')
  })

  it('una clave solo en español cae a español cuando falta en inglés', () => {
    expect(i18n.createI18n({ locale: 'ja', dictionaries: { es: { 'erp.solo': 'Solo español' } } }).t('erp.solo')).toBe('Solo español')
  })

  it('el inglés propio gana al español propio en ja, pero nunca interviene en es', () => {
    const dictionaries = { es: { 'erp.k': 'es' }, en: { 'erp.k': 'en' } }
    expect([i18n.createI18n({ locale: 'ja', dictionaries }).t('erp.k'), i18n.createI18n({ locale: 'es', dictionaries }).t('erp.k')]).toEqual(['en', 'es'])
  })

  it('el diccionario japonés de la instancia gana a todos y interpola parámetros', () => {
    const instance = i18n.createI18n({ locale: 'ja', dictionaries: { ja: { 'erp.n': '{n}件' }, en: { 'erp.n': '{n} items' } } })
    expect(instance.t('erp.n', { n: 3 })).toBe('3件')
  })

  it('extendDictionary en ja es global y no toca es ni en', () => {
    i18n.extendDictionary('ja', { 'nebula.datepicker.today': '今日' })
    i18n.setLocale('ja')
    expect(i18n.useI18n().t('nebula.datepicker.today')).toBe('今日')
    i18n.setLocale('en')
    expect(i18n.useI18n().t('nebula.datepicker.today')).toBe('Today')
    i18n.setLocale('es')
    expect(i18n.useI18n().t('nebula.datepicker.today')).toBe('Hoy')
  })

  it('una clave __proto__ japonesa no altera prototipos', () => {
    i18n.extendDictionary('ja', JSON.parse('{"__proto__": "texto"}'))
    i18n.setLocale('ja')
    expect(i18n.useI18n().t('__proto__')).toBe('texto')
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
  })

  it('cambiar de ja a en es reactivo', () => {
    i18n.extendDictionary('ja', { 'erp.k': 'ja' })
    i18n.extendDictionary('en', { 'erp.k': 'en' })
    const text = computed(() => i18n.useI18n().t('erp.k'))
    i18n.setLocale('ja')
    expect(text.value).toBe('ja')
    i18n.setLocale('en')
    expect(text.value).toBe('en')
  })

  describe.each([
    ['es', 'en', 'Hoy', 'Today'],
    ['en', 'es', 'Today', 'Hoy'],
    ['es', 'ja', 'Hoy', '今日'],
    ['ja', 'en', '今日', 'Today'],
    ['ja', 'es', '今日', 'Hoy'],
  ] as const)('transición %s->%s', (from, to, before, after) => {
    it(`${from}->${to} cambia el texto del selector de fecha en vivo`, () => {
      i18n.extendDictionary('ja', { 'nebula.datepicker.today': '今日' })
      const text = computed(() => i18n.useI18n().t('nebula.datepicker.today'))
      i18n.setLocale(from)
      expect(text.value).toBe(before)
      i18n.setLocale(to)
      expect(text.value).toBe(after)
    })
  })

  it('la librería no incluye diccionario japonés propio', () => {
    expect(readdirSync(resolve(process.cwd(), 'src/utils/i18n')).sort()).toEqual(['en.ts', 'es.ts'])
  })
})

describe('diccionarios de instancia y extensiones', () => {
  it('dos instancias no comparten sus textos propios ni los filtran a la global', () => {
    const first = i18n.createI18n({ dictionaries: { es: { 'nebula.datepicker.today': 'Uno' } } })
    const second = i18n.createI18n({ dictionaries: { es: { 'nebula.datepicker.today': 'Dos' } } })
    expect([first.t('nebula.datepicker.today'), second.t('nebula.datepicker.today'), i18n.useI18n().t('nebula.datepicker.today')]).toEqual([
      'Uno',
      'Dos',
      'Hoy',
    ])
  })

  it('modificar el objeto entregado después de crear no altera la instancia', () => {
    const entries = { 'erp.t': 'antes' }
    const instance = i18n.createI18n({ dictionaries: { es: entries } })
    entries['erp.t'] = 'después'
    expect(instance.t('erp.t')).toBe('antes')
  })

  it('extendDictionary alcanza instancias ya creadas', () => {
    const instance = i18n.createI18n({ locale: 'en' })
    i18n.extendDictionary('en', { 'erp.late': 'Late' })
    expect(instance.t('erp.late')).toBe('Late')
  })

  it('el texto propio de la instancia prevalece sobre una extensión global', () => {
    const instance = i18n.createI18n({ dictionaries: { es: { 'erp.t': 'propio' } } })
    i18n.extendDictionary('es', { 'erp.t': 'global' })
    expect([instance.t('erp.t'), i18n.useI18n().t('erp.t')]).toEqual(['propio', 'global'])
  })

  it('extender dos veces la misma clave deja el último texto', () => {
    i18n.extendDictionary('es', { 'erp.t': 'uno' })
    i18n.extendDictionary('es', { 'erp.t': 'dos' })
    expect(i18n.useI18n().t('erp.t')).toBe('dos')
  })

  it('extender un idioma inválido escribe en español sin contaminar Object.prototype', () => {
    i18n.extendDictionary('__proto__' as never, { 'erp.polucion': 'x' })
    expect(({} as Record<string, unknown>)['erp.polucion']).toBeUndefined()
    expect(i18n.useI18n().t('erp.polucion')).toBe('x')
  })

  it('un texto ya calculado reacciona a una clave añadida después', () => {
    const text = computed(() => i18n.useI18n().t('erp.nueva'))
    expect(text.value).toBe('erp.nueva')
    i18n.extendDictionary('es', { 'erp.nueva': 'Nueva' })
    expect(text.value).toBe('Nueva')
  })

  it('un texto ya calculado reacciona a cambios repetidos de idioma', () => {
    const text = computed(() => i18n.useI18n().t('nebula.datepicker.today'))
    const seen = (['es', 'en', 'es', 'en'] as const).map((locale) => {
      i18n.setLocale(locale)
      return text.value
    })
    expect(seen).toEqual(['Hoy', 'Today', 'Hoy', 'Today'])
  })
})

describe('useI18n e inyección', () => {
  it('fuera de setup entrega la instancia global sin avisos de Vue', () => {
    const warn = vi.spyOn(console, 'warn')
    expect(i18n.useI18n()).toBe(i18n.useI18n())
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('en un componente sin proveedor entrega la global sin avisos', () => {
    const warn = vi.spyOn(console, 'warn')
    expect(resolveInside()).toBe(i18n.useI18n())
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('dos aplicaciones con instancias distintas reciben cada una la suya', () => {
    const first = i18n.createI18n({ locale: 'en' })
    const second = i18n.createI18n({ locale: 'es' })
    expect(resolveInside({ [i18n.NEBULA_I18N as symbol]: first })).toBe(first)
    expect(resolveInside({ [i18n.NEBULA_I18N as symbol]: second })).toBe(second)
  })

  it('respeta la instancia proporcionada a la aplicación en su contexto', () => {
    const own = i18n.createI18n({ locale: 'en' })
    const app = createApp({ render: () => null })
    app.provide(i18n.NEBULA_I18N, own)
    expect(app.runWithContext(() => i18n.useI18n())).toBe(own)
    expect(i18n.useI18n()).not.toBe(own)
  })
})

describe('contenido de los diccionarios (AC-052.2)', () => {
  it('todas las claves de ambos idiomas llevan el prefijo nebula', async () => {
    const { es, en } = await dictionariesOf()
    const keys = [...Object.keys(es), ...Object.keys(en)]
    expect(keys).toHaveLength(1322)
    expect(keys.filter((key) => !key.startsWith('nebula.'))).toEqual([])
  })

  it('español e inglés declaran las mismas claves', async () => {
    const { es, en } = await dictionariesOf()
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort())
  })

  it('cada clave usa los mismos marcadores en ambos idiomas', async () => {
    const { es, en } = await dictionariesOf()
    expect(Object.keys(es).map((key) => [key, placeholders(en[key])])).toEqual(Object.keys(es).map((key) => [key, placeholders(es[key])]))
  })

  it.each([
    ['nebula.datepicker.placeholder', 'Elegir fecha', 'Pick a date'],
    ['nebula.datepicker.calendar', 'Calendario, {month}', 'Calendar, {month}'],
    ['nebula.datepicker.today', 'Hoy', 'Today'],
    ['nebula.datepicker.clear', 'Borrar', 'Clear'],
    ['nebula.objectpicker.none', 'Sin selección', 'No selection'],
    ['nebula.objectpicker.remove', 'Quitar {label}', 'Remove {label}'],
    ['nebula.objectpicker.choose', 'Elegir: {label}', 'Choose: {label}'],
    ['nebula.objectpicker.search', 'Buscar…', 'Search…'],
    ['nebula.objectpicker.searchLabel', 'Buscar en la lista', 'Search the list'],
    ['nebula.objectpicker.noMatches', 'Sin coincidencias para «{query}».', 'No matches for “{query}”.'],
    [
      'nebula.objectpicker.selectedOne',
      '{count} seleccionado · arrastra la cabecera para mover o la esquina para redimensionar',
      '{count} selected · drag the header to move or the corner to resize',
    ],
    [
      'nebula.objectpicker.selectedMany',
      '{count} seleccionados · arrastra la cabecera para mover o la esquina para redimensionar',
      '{count} selected · drag the header to move or the corner to resize',
    ],
    ['nebula.objectpicker.apply', 'Aplicar selección', 'Apply selection'],
    ['nebula.common.cancel', 'Cancelar', 'Cancel'],
  ])('publica el texto acordado de %s', (key, spanish, english) => {
    expect([i18n.createI18n({ locale: 'es' }).t(key), i18n.createI18n({ locale: 'en' }).t(key)]).toEqual([spanish, english])
  })

  it('el generador resuelve su texto de dominio, que la librería no traía', () => {
    expect(i18n.useI18n().t('erp.pedido.titulo')).toBe('erp.pedido.titulo')
    i18n.extendDictionary('es', { 'erp.pedido.titulo': 'Pedido' })
    expect(i18n.useI18n().t('erp.pedido.titulo')).toBe('Pedido')
  })
})

describe('plugin y API pública', () => {
  const install = async (options?: { locale?: 'es' | 'en' }) => {
    const { NebulaUI } = await import('../src/plugin')
    createApp({ render: () => null }).use(NebulaUI, options)
  }

  it('sin la opción locale no pisa el idioma ya elegido', async () => {
    i18n.setLocale('en')
    await install()
    expect(i18n.useI18n().locale).toBe('en')
  })

  it('con la opción locale fija el idioma global', async () => {
    await install({ locale: 'en' })
    expect(i18n.useI18n().locale).toBe('en')
  })

  it('la librería exporta el servicio de textos', async () => {
    const library = await import('../src/index')
    expect([library.useI18n, library.createI18n, library.setLocale, library.extendDictionary, library.NEBULA_I18N]).toEqual([
      i18n.useI18n,
      i18n.createI18n,
      i18n.setLocale,
      i18n.extendDictionary,
      i18n.NEBULA_I18N,
    ])
  })
})
