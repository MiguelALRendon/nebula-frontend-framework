import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ts from 'typescript'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalogRows, pascalCase, registryKey, SECTION_TONES, toneNames, TONES } from './support/status-catalog'

type Service = typeof import('../src/utils/status')

const here = dirname(fileURLToPath(import.meta.url))
const catalog = readFileSync(resolve(here, '../../../docs/catalog/catalogo-subestados.md'), 'utf8')
const rows = catalogRows(catalog)
const tokenOf = toneNames(catalog)

let status: Service
let builtIn: string[]

beforeEach(async () => {
  vi.resetModules()
  const set = vi.spyOn(Map.prototype, 'set')
  status = await import('../src/utils/status')
  builtIn = set.mock.calls.filter(([, value]) => typeof value === 'object' && value !== null && 'labelKey' in value).map(([key]) => key as string)
  set.mockRestore()
})

const definition = (tone: string, extra: Record<string, unknown> = {}) => ({ tone, icon: 'info', labelKey: 'erp.status.x', ...extra }) as never

describe('lectura del catálogo aprobado', () => {
  it('el catálogo está aprobado y trae 32 sub-estados sin ids repetidos', () => {
    expect(catalog).toMatch(/^estado: aprobado$/m)
    expect(rows).toHaveLength(32)
    expect(new Set(rows.map((row) => row.id)).size).toBe(32)
  })

  it('cada fila declara el tono de la sección en la que está', () => {
    expect(rows.map((row) => [row.id, row.tone])).toEqual(rows.map((row) => [row.id, SECTION_TONES[row.section]]))
    expect(new Set(rows.map((row) => row.section)).size).toBe(4)
  })

  it('la correspondencia de tonos del catálogo es exactamente la de StatusTone', () => {
    expect(Object.fromEntries(tokenOf)).toEqual({ informacion: 'info', exito: 'success', advertencia: 'warning', error: 'error' })
  })

  it('una fila con una celda vacía detiene la lectura en lugar de ignorarse', () => {
    expect(() => catalogRows('## Error\n\n| id | tono | icono | texto es | texto en |\n|---|---|---|---|---|\n| roto | error | ban | | Broken |\n')).toThrow(
      'roto',
    )
  })
})

describe('resolveStatus con ids que no están en el catálogo', () => {
  it.each([
    'no-existe',
    '',
    'Borrador',
    'BORRADOR',
    ' borrador',
    'borrador ',
    'borrador\n',
    'en revision',
    'en_revision',
    'en-revisión',
    'Cancelado',
    'nebula.status.borrador',
    'success',
    'neutral',
    '__proto__',
    'toString',
    'constructor',
    'hasOwnProperty',
    'valueOf',
  ])('%j lanza un error que nombra el id y hasStatus lo niega', (id) => {
    expect(status.hasStatus(id)).toBe(false)
    expect(() => status.resolveStatus(id)).toThrow(new Error(`Sub-estado desconocido: ${id}`))
  })

  it.each([undefined, null, 0])('un id %j lanza en lugar de dar un tono por defecto', (id) => {
    expect(status.hasStatus(id as never)).toBe(false)
    expect(() => status.resolveStatus(id as never)).toThrow('Sub-estado desconocido')
  })
})

describe('tabla inicial frente al catálogo, fila por fila', () => {
  it('el código declara los mismos ids que el catálogo, sin sobrantes ni faltantes', () => {
    expect([...builtIn].sort()).toEqual(rows.map((row) => row.id).sort())
  })

  it.each(rows)('$id usa el tono, el icono y la clave de texto de su fila', (row) => {
    expect(status.hasStatus(row.id)).toBe(true)
    expect(status.resolveStatus(row.id)).toStrictEqual({ tone: tokenOf.get(row.tone), icon: registryKey(row.icon), labelKey: `nebula.status.${row.id}` })
  })

  it.each(rows)('$id pinta el glifo $icon de Lucide a través del registro', async (row) => {
    const { icons } = await import('../src/icons')
    const library = (await import('@lucide/vue')) as unknown as Record<string, unknown>
    const expected = library[pascalCase(row.icon)]
    expect(expected).toBeDefined()
    const key = status.resolveStatus(row.id).icon
    expect(Object.hasOwn(icons, key)).toBe(true)
    expect(icons[key]).toBe(expected)
  })

  it.each(rows)('$id tiene su texto del catálogo en español y en inglés', async (row) => {
    const { createI18n } = await import('../src/utils/i18n')
    const { labelKey } = status.resolveStatus(row.id)
    expect([createI18n({ locale: 'es' }).t(labelKey), createI18n({ locale: 'en' }).t(labelKey)]).toEqual([row.es, row.en])
  })

  it.each(['es', 'en'] as const)('el diccionario %s no tiene textos de estado huérfanos', async (locale) => {
    const dictionary = (await import(`../src/utils/i18n/${locale}.ts`))[locale] as Record<string, string>
    expect(
      Object.keys(dictionary)
        .filter((key) => key.startsWith('nebula.status.'))
        .sort(),
    ).toEqual(rows.map((row) => `nebula.status.${row.id}`).sort())
  })

  it.each(['es', 'en'] as const)('en %s no hay dos estados con el mismo texto', (locale) => {
    expect(new Set(rows.map((row) => row[locale])).size).toBe(rows.length)
  })

  it('ningún icono se repite entre tonos distintos', () => {
    const tonesByIcon = new Map<string, Set<string>>()
    for (const row of rows) {
      const { icon, tone } = status.resolveStatus(row.id)
      tonesByIcon.set(icon, (tonesByIcon.get(icon) ?? new Set()).add(tone))
    }
    expect([...tonesByIcon].filter(([, tones]) => tones.size > 1)).toEqual([])
  })

  it('NebulaIcon pinta un svg con contenido para cada estado', async () => {
    const NebulaIcon = (await import('../src/components/NebulaIcon.vue')).default
    const empty = rows.filter((row) => {
      const wrapper = mount(NebulaIcon, { props: { name: status.resolveStatus(row.id).icon } })
      const painted = wrapper.element.nodeName.toLowerCase() === 'svg' && wrapper.element.childElementCount > 0
      wrapper.unmount()
      return !painted
    })
    expect(empty).toEqual([])
  })

  it.each([
    ['borrador', 'info'],
    ['cancelado', 'error'],
  ])('%s pertenece al tono %s', (id, tone) => {
    expect(status.resolveStatus(id).tone).toBe(tone)
  })

  it('modificar el resultado devuelto no altera la tabla', () => {
    const first = status.resolveStatus('borrador')
    first.tone = 'error'
    first.icon = 'ban'
    expect(status.resolveStatus('borrador')).toEqual({ tone: 'info', icon: 'file-pen-line', labelKey: 'nebula.status.borrador' })
  })
})

describe('registerStatuses', () => {
  it.each([
    ['', 'Id de sub-estado no válido'],
    ['   ', 'Id de sub-estado no válido'],
    [' erp-x ', 'Id de sub-estado no válido'],
    ['Borrador', 'Sub-estado ya registrado: Borrador'],
  ])('rechaza el id %j sin registrar nada', (id, message) => {
    expect(() => status.registerStatuses({ 'erp-ok': definition('info'), [id]: definition('info') })).toThrow(message)
    expect([status.hasStatus('erp-ok'), status.hasStatus(id)]).toEqual([false, false])
  })

  it.each([
    [{ icon: '' }, 'Falta el icono en erp-x'],
    [{ icon: '  ' }, 'Falta el icono en erp-x'],
    [{ icon: undefined }, 'Falta el icono en erp-x'],
    [{ icon: 7 }, 'Falta el icono en erp-x'],
    [{ labelKey: '' }, 'Falta la clave de texto en erp-x'],
    [{ labelKey: undefined }, 'Falta la clave de texto en erp-x'],
  ])('rechaza un estado que solo se distinguiría por color: %j', (extra, message) => {
    expect(() => status.registerStatuses({ 'erp-x': definition('info', extra) })).toThrow(message)
    expect(status.hasStatus('erp-x')).toBe(false)
  })

  it('rechaza dos ids de la misma tabla que solo difieren en mayúsculas', () => {
    expect(() => status.registerStatuses({ 'erp-dup': definition('info'), 'Erp-Dup': definition('info') })).toThrow('Sub-estado ya registrado: Erp-Dup')
    expect([status.hasStatus('erp-dup'), status.hasStatus('Erp-Dup')]).toEqual([false, false])
  })

  it('rechaza la colisión por mayúsculas sin importar el orden de registro', () => {
    status.registerStatuses({ MiEstado: definition('info') })
    expect(() => status.registerStatuses({ miestado: definition('info') })).toThrow('Sub-estado ya registrado: miestado')
    expect(status.hasStatus('miestado')).toBe(false)
  })

  it('rechaza una tabla en forma de arreglo', () => {
    expect(() => status.registerStatuses([definition('info')] as never)).toThrow('no puede ser un arreglo')
    expect(status.hasStatus('0')).toBe(false)
  })

  it('rechaza una definición cuyas propiedades solo son heredadas', () => {
    expect(() => status.registerStatuses({ 'erp-x': Object.create(definition('info')) })).toThrow('Tono no permitido en erp-x')
    expect(status.hasStatus('erp-x')).toBe(false)
  })

  it.each(['neutral', 'quinto', 'Success', ' info', 'info ', 'exito', 'informacion', '', undefined, null, '__proto__', 'toString'])(
    'rechaza el tono %j y no registra el estado',
    (tone) => {
      expect(() => status.registerStatuses({ 'erp-x': definition(tone as string) })).toThrow('Tono no permitido en erp-x')
      expect(status.hasStatus('erp-x')).toBe(false)
    },
  )

  it.each([
    ['después', { 'erp-bueno': 'info', 'erp-malo': 'neutral' }],
    ['antes', { 'erp-malo': 'neutral', 'erp-bueno': 'info' }],
  ])('con la entrada inválida %s de la válida no registra ninguna', (_, tones) => {
    const table = Object.fromEntries(Object.entries(tones).map(([id, tone]) => [id, definition(tone)]))
    expect(() => status.registerStatuses(table)).toThrow('erp-malo')
    expect([status.hasStatus('erp-bueno'), status.hasStatus('erp-malo')]).toEqual([false, false])
  })

  it('rechaza un id del catálogo sin sustituir el original ni registrar el resto', () => {
    expect(() => status.registerStatuses({ 'erp-nuevo': definition('info'), cancelado: definition('success') })).toThrow('Sub-estado ya registrado: cancelado')
    expect(status.resolveStatus('cancelado').tone).toBe('error')
    expect(status.hasStatus('erp-nuevo')).toBe(false)
  })

  it('rechaza registrar dos veces el mismo id propio', () => {
    status.registerStatuses({ 'erp-x': definition('warning') })
    expect(() => status.registerStatuses({ 'erp-x': definition('success') })).toThrow('Sub-estado ya registrado: erp-x')
    expect(status.resolveStatus('erp-x').tone).toBe('warning')
  })

  it('una tabla vacía no cambia nada', () => {
    status.registerStatuses({})
    expect(status.resolveStatus('borrador').tone).toBe('info')
    expect(status.hasStatus('')).toBe(false)
  })

  it('modificar la tabla entregada después de registrar no altera el estado', () => {
    const table = { 'erp-x': { tone: 'info' as const, icon: 'info', labelKey: 'erp.status.x' } }
    status.registerStatuses(table)
    table['erp-x'].tone = 'neutral' as never
    expect(status.resolveStatus('erp-x').tone).toBe('info')
  })

  it('los ids __proto__ y toString aportados por JSON se guardan como datos sin tocar prototipos', () => {
    status.registerStatuses(
      JSON.parse('{"__proto__": {"tone": "info", "icon": "info", "labelKey": "erp.p"}, "toString": {"tone": "error", "icon": "ban", "labelKey": "erp.t"}}'),
    )
    expect([status.resolveStatus('__proto__').labelKey, status.resolveStatus('toString').labelKey]).toEqual(['erp.p', 'erp.t'])
    expect(({} as Record<string, unknown>).tone).toBeUndefined()
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
  })

  it('un estado propio con un glifo fuera del registro no pinta nada hasta registrarlo', async () => {
    const { icons, registerIcons } = await import('../src/icons')
    const NebulaIcon = (await import('../src/components/NebulaIcon.vue')).default
    status.registerStatuses({ 'erp-x': definition('info', { icon: 'erp-glifo' }) })
    const { icon } = status.resolveStatus('erp-x')
    expect(Object.hasOwn(icons, icon)).toBe(false)
    registerIcons({ [icon]: { render: () => null, name: 'ErpGlifo' } })
    expect(
      mount(NebulaIcon, { props: { name: icon } })
        .findComponent({ name: 'ErpGlifo' })
        .exists(),
    ).toBe(true)
  })

  it.each(TONES)('el generador añade un estado propio con el tono %s y su texto', async (tone) => {
    const { extendDictionary, useI18n } = await import('../src/utils/i18n')
    extendDictionary('es', { 'erp.status.surtido': 'Surtido' })
    status.registerStatuses({ 'erp-surtido': { tone, icon: 'package-check', labelKey: 'erp.status.surtido' } })
    const found = status.resolveStatus('erp-surtido')
    expect([found.tone, found.icon, useI18n().t(found.labelKey)]).toEqual([tone, 'package-check', 'Surtido'])
  })
})

describe('el tipo StatusTone', () => {
  const probe = join(here, '__status_probe__.ts')

  function typeErrors(tone: string): number[] {
    const code = `import { registerStatuses } from '../src/utils/status'\nregisterStatuses({ x: { tone: '${tone}', icon: 'info', labelKey: 'k' } })\n`
    const options: ts.CompilerOptions = {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      types: [],
    }
    const host = ts.createCompilerHost(options)
    const original = { getSourceFile: host.getSourceFile.bind(host), fileExists: host.fileExists.bind(host) }
    host.fileExists = (file) => file === probe || original.fileExists(file)
    host.getSourceFile = (file, language, ...rest) =>
      file === probe ? ts.createSourceFile(file, code, language) : original.getSourceFile(file, language, ...rest)
    const program = ts.createProgram([probe], options, host)
    return program.getSemanticDiagnostics(program.getSourceFile(probe)).map((diagnostic) => diagnostic.code)
  }

  it.each(['neutral', 'quinto'])(
    'no admite el tono %s al compilar',
    (tone) => {
      expect(typeErrors(tone)).toEqual([2322])
    },
    60_000,
  )

  it('admite un tono de los cuatro', () => {
    expect(typeErrors('warning')).toEqual([])
  }, 60_000)
})

describe('API pública', () => {
  it('la librería exporta el servicio de estados', async () => {
    const library = await import('../src/index')
    expect([library.resolveStatus, library.hasStatus, library.registerStatuses]).toEqual([status.resolveStatus, status.hasStatus, status.registerStatuses])
  })
})
