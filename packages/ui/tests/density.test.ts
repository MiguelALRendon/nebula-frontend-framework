import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMPONENT_TOKENS, demandsOf44, MIN_TARGET, MODES, parseBlocks, px, REDUCED_TOKENS, targetViolations, tokensFor } from './support/density-css'

const here = dirname(fileURLToPath(import.meta.url))
const tokensDir = resolve(here, '../../tokens/css')
const tokensCss = readFileSync(join(tokensDir, 'tokens.css'), 'utf8')
const filesUnder = (dir: string, extension: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return filesUnder(path, extension)
    return path.endsWith(extension) ? [path] : []
  })
const styleSheets = () => [
  ...filesUnder(tokensDir, '.css').map((path) => readFileSync(path, 'utf8')),
  ...filesUnder(resolve(here, '../src'), '.vue').flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]),
  ),
]
const sabotage = (selector: string, declaration: string) => `${tokensCss}\n${selector} { ${declaration}; }`

describe('tokens de densidad', () => {
  it.each(['--h-control-sm', '--tap', '--h-row'])('la auditoría rechaza %s compacto por debajo de 24 px', (token) => {
    expect(targetViolations(sabotage("[data-density='compact']", `${token}: 23px`))).toEqual([`compact ${token}`])
  })

  it('la auditoría rechaza un --tap menor de 24 px en ambos modos', () => {
    expect(targetViolations(sabotage(':root', '--tap: 20px'))).toEqual(['comfortable --tap', 'compact --tap'])
  })

  it('la auditoría falla en lugar de aprobar cuando un token no está en píxeles', () => {
    expect(() => targetViolations(sabotage(':root', '--tap: auto'))).toThrow('--tap')
  })

  it.each(MODES)('en modo %s ningún token de objetivo táctil baja de 24 px', (mode) => {
    const tokens = tokensFor(tokensCss, mode)
    expect(px(tokens, '--tap')).toBe(MIN_TARGET)
    expect(px(tokens, '--h-control-sm')).toBeGreaterThanOrEqual(MIN_TARGET)
    expect(targetViolations(tokensCss)).toEqual([])
  })

  it('sin atributo y con data-density comfortable rige el modo cómodo de 44, 36, 52 y 52 px', () => {
    const tokens = tokensFor(tokensCss, 'comfortable')
    expect(REDUCED_TOKENS.map((name) => px(tokens, name))).toEqual([44, 36, 52, 52, 8, 12, 16, 20, 24])
    expect(tokens.get('--density')).toBe('comfortable')
    const owner = parseBlocks(tokensCss).find((block) => block.declarations.some(([name]) => name === '--h-control'))
    expect(owner?.selectors).toEqual([':root', "[data-density='comfortable']"])
  })

  it('compacto declara las alturas y espaciados calibrados', () => {
    const tokens = tokensFor(tokensCss, 'compact')
    expect(REDUCED_TOKENS.map((name) => px(tokens, name))).toEqual([36, 28, 44, 36, 6, 9, 12, 15, 18])
    expect(tokens.get('--density')).toBe('compact')
  })

  it('el bloque compacto solo declara variables CSS tras un selector de atributo', () => {
    const blocks = parseBlocks(tokensCss).filter((block) => block.selectors.includes("[data-density='compact']"))
    expect(blocks).toHaveLength(1)
    expect(blocks[0].selectors).toEqual(["[data-density='compact']"])
    const declared = blocks[0].declarations.map(([name]) => name)
    expect(declared.slice().sort()).toEqual(['--density', '--pad-window', ...REDUCED_TOKENS, ...COMPONENT_TOKENS].sort())
  })

  it.each(COMPONENT_TOKENS)('compacto no agranda %s respecto de cómodo', (token) => {
    expect(px(tokensFor(tokensCss, 'compact'), token)).toBeLessThan(px(tokensFor(tokensCss, 'comfortable'), token))
  })

  it.each(['--h-option', '--h-seg', '--sw-w', '--sw-h', '--check-size', '--day-size'])('compacto mantiene %s en al menos 24 px', (token) => {
    expect(px(tokensFor(tokensCss, 'compact'), token)).toBeGreaterThanOrEqual(MIN_TARGET)
  })

  it('el relleno de las ventanas sigue la densidad', () => {
    expect(tokensFor(tokensCss, 'comfortable').get('--pad-window')).toBe('var(--sp-7)')
    expect(tokensFor(tokensCss, 'compact').get('--pad-window')).toBe('var(--sp-6)')
  })

  it.each(REDUCED_TOKENS)('compacto reduce %s respecto de cómodo', (token) => {
    expect(px(tokensFor(tokensCss, 'compact'), token)).toBeLessThan(px(tokensFor(tokensCss, 'comfortable'), token))
  })
})

describe('44 px no es requisito', () => {
  it.each([
    [':root', '--tap: 44px'],
    [':root', '--target-min: 44px'],
    ['.chip button', 'min-height: 44px'],
    ['.chip button', 'min-width: 44px'],
  ])('detecta la exigencia saboteada en %s { %s }', (selector, declaration) => {
    expect(demandsOf44(sabotage(selector, declaration))).toEqual([declaration.split(':')[0]])
  })

  it('--tap se declara una sola vez y vale 24 px', () => {
    const declared = filesUnder(tokensDir, '.css')
      .flatMap((path) => parseBlocks(readFileSync(path, 'utf8')))
      .flatMap((block) => block.declarations)
      .filter(([name]) => name === '--tap')
    expect(declared).toEqual([['--tap', '24px']])
  })

  it('compacto baja los controles de 44 px', () => {
    const tokens = tokensFor(tokensCss, 'compact')
    expect(px(tokens, '--h-control')).toBeLessThan(44)
    expect(px(tokens, '--h-control-sm')).toBeLessThan(44)
  })

  it('ninguna hoja de la librería exige 44 px como mínimo', () => {
    const sheets = styleSheets()
    expect(sheets.length).toBeGreaterThan(10)
    expect(sheets.flatMap(demandsOf44)).toEqual([])
  })
})

describe('objetivo táctil del chip', () => {
  it('el botón de quitar un chip mide --tap en ancho y alto', () => {
    const source = readFileSync(resolve(here, '../src/components/internal/TagChip.vue'), 'utf8')
    const style = source.split('<style scoped>')[1].split('</style>')[0]
    const rule = parseBlocks(style).find((block) => block.selectors.includes('.tag-chip.is-tinted .tag-chip-remove'))
    const declarations = new Map(rule?.declarations)
    expect(declarations.get('width')).toBe('var(--tap)')
    expect(declarations.get('height')).toBe('var(--tap)')
  })
})

describe('almacén de densidad', () => {
  const load = () => import('../src/stores/density')
  const attribute = () => document.documentElement.dataset.density
  const stubStorage = (methods: { getItem?: (key: string) => string | null; setItem?: (key: string, value: string) => void }) => {
    const storage = { getItem: vi.fn(methods.getItem ?? (() => null)), setItem: vi.fn(methods.setItem ?? (() => undefined)) }
    vi.stubGlobal('localStorage', storage)
    return storage
  }

  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    delete document.documentElement.dataset.density
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('arranca en cómodo y sin tocar el documento al importarse', async () => {
    const { density } = await load()
    expect(density.mode).toBe('comfortable')
    expect(attribute()).toBeUndefined()
  })

  it.each(['enorme', '', 'COMPACT', ' compact', null, undefined, 42, {}])('applyDensity trata el modo inválido %j como cómodo', async (value) => {
    const { density, applyDensity } = await load()
    density.mode = value as never
    applyDensity()
    expect(attribute()).toBe('comfortable')
    expect(density.mode).toBe('comfortable')
  })

  it('applyDensity sin document no escribe ni altera el estado', async () => {
    const { density, applyDensity } = await load()
    density.mode = 'enorme' as never
    vi.stubGlobal('document', undefined)
    expect(() => applyDensity()).not.toThrow()
    expect(density.mode).toBe('enorme')
    vi.unstubAllGlobals()
    expect(attribute()).toBeUndefined()
  })

  it.each(['enorme', 'Compact', '', '{"mode":"compact"}', 'null'])(
    'una preferencia guardada corrupta %j cae a cómodo aunque la opción pida compacto',
    async (saved) => {
      localStorage.setItem('nebula-density', saved)
      const { density, initDensity } = await load()
      initDensity({ mode: 'compact' })
      expect(density.mode).toBe('comfortable')
      expect(attribute()).toBe('comfortable')
    },
  )

  it('una opción de modo inválida cae a cómodo', async () => {
    const { density, initDensity } = await load()
    density.mode = 'compact'
    initDensity({ mode: 'enorme' as never })
    expect(density.mode).toBe('comfortable')
    expect(attribute()).toBe('comfortable')
  })

  it.each([
    ['comfortable', 'compact'],
    ['compact', 'comfortable'],
  ] as const)('la preferencia guardada %s prevalece sobre la opción %s', async (saved, option) => {
    localStorage.setItem('nebula-density', saved)
    const { density, initDensity } = await load()
    initDensity({ mode: option })
    expect(density.mode).toBe(saved)
    expect(attribute()).toBe(saved)
  })

  it('solo lee la clave del storageKey indicado', async () => {
    localStorage.setItem('nebula-density', 'compact')
    const { density, initDensity } = await load()
    initDensity({ storageKey: 'otra-app' })
    expect(density.mode).toBe('comfortable')
  })

  it('recupera y guarda bajo el storageKey indicado sin tocar el predeterminado', async () => {
    localStorage.setItem('mi-app-density', 'compact')
    const { density, initDensity } = await load()
    initDensity({ storageKey: 'mi-app' })
    expect(density.mode).toBe('compact')
    density.mode = 'comfortable'
    await nextTick()
    expect(localStorage.getItem('mi-app-density')).toBe('comfortable')
    expect(localStorage.getItem('nebula-density')).toBeNull()
  })

  it('inicializar no convierte la opción en preferencia guardada', async () => {
    const { initDensity } = await load()
    initDensity({ mode: 'compact' })
    await nextTick()
    expect(localStorage.getItem('nebula-density')).toBeNull()
  })

  it('aplica y guarda cada cambio de una secuencia repetida', async () => {
    const { density, initDensity } = await load()
    initDensity()
    for (const mode of ['compact', 'comfortable', 'compact', 'comfortable', 'compact'] as const) {
      density.mode = mode
      await nextTick()
      expect([attribute(), localStorage.getItem('nebula-density')]).toEqual([mode, mode])
    }
  })

  it('varios cambios en el mismo tick dejan solo el último', async () => {
    const { density, initDensity } = await load()
    const { setItem: write } = stubStorage({})
    initDensity()
    density.mode = 'compact'
    density.mode = 'comfortable'
    density.mode = 'compact'
    await nextTick()
    expect(write.mock.calls).toEqual([['nebula-density', 'compact']])
    expect(attribute()).toBe('compact')
  })

  it('un valor inválido asignado después de inicializar se corrige en estado, documento y almacenamiento', async () => {
    const { density, initDensity } = await load()
    initDensity({ mode: 'compact' })
    density.mode = 'enorme' as never
    await nextTick()
    await nextTick()
    expect(density.mode).toBe('comfortable')
    expect(attribute()).toBe('comfortable')
    expect(localStorage.getItem('nebula-density')).toBe('comfortable')
  })

  it('si leer el almacenamiento lanza, usa la opción', async () => {
    const { getItem: read } = stubStorage({
      getItem: () => {
        throw new Error('SecurityError')
      },
    })
    const { density, initDensity } = await load()
    expect(() => initDensity({ mode: 'compact' })).not.toThrow()
    expect(read).toHaveBeenCalledWith('nebula-density')
    expect(density.mode).toBe('compact')
    expect(attribute()).toBe('compact')
  })

  it('si guardar lanza, sigue aplicando los cambios sin errores de Vue', async () => {
    const { setItem: write } = stubStorage({
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    const warn = vi.spyOn(console, 'warn')
    const error = vi.spyOn(console, 'error')
    const { density, initDensity } = await load()
    initDensity()
    for (const mode of ['compact', 'comfortable', 'compact'] as const) {
      density.mode = mode
      await nextTick()
      expect(attribute()).toBe(mode)
    }
    expect(write).toHaveBeenCalledTimes(3)
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })

  it('sin localStorage disponible inicializa y sigue los cambios', async () => {
    vi.stubGlobal('localStorage', undefined)
    const warn = vi.spyOn(console, 'warn')
    const { density, initDensity } = await load()
    initDensity({ mode: 'compact' })
    density.mode = 'comfortable'
    await nextTick()
    expect(attribute()).toBe('comfortable')
    expect(warn).not.toHaveBeenCalled()
  })

  it('sin document inicializa, corrige valores inválidos y guarda', async () => {
    vi.stubGlobal('document', undefined)
    const { density, initDensity } = await load()
    expect(() => initDensity({ mode: 'compact' })).not.toThrow()
    expect(density.mode).toBe('compact')
    density.mode = 'enorme' as never
    await nextTick()
    await nextTick()
    expect(density.mode).toBe('comfortable')
    expect(localStorage.getItem('nebula-density')).toBe('comfortable')
  })

  it('cambiar el tema no cambia la densidad', async () => {
    const { initDensity } = await load()
    const { applyTheme, toggleTheme, theme } = await import('../src/stores/theme')
    initDensity({ mode: 'compact' })
    theme.mode = 'light'
    toggleTheme()
    applyTheme(false)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(attribute()).toBe('compact')
  })

  it('inicializa en compacto cuando la opción lo pide', async () => {
    const { density, initDensity } = await load()
    initDensity({ mode: 'compact' })
    expect([density.mode, attribute()]).toEqual(['compact', 'compact'])
  })
})

describe('NebulaUI.install y API pública', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    delete document.documentElement.dataset.density
  })

  it('sin opciones de densidad deja el modo cómodo', async () => {
    const { NebulaUI } = await import('../src/plugin')
    createApp({}).use(NebulaUI)
    expect(document.documentElement.dataset.density).toBe('comfortable')
  })

  it('pasa las opciones de densidad al almacén exportado por la librería', async () => {
    const library = await import('../src/index')
    createApp({}).use(library.NebulaUI, { density: { mode: 'compact', storageKey: 'plugin' } })
    expect(library.density.mode).toBe('compact')
    expect(document.documentElement.dataset.density).toBe('compact')
    library.density.mode = 'comfortable'
    await nextTick()
    expect(localStorage.getItem('plugin-density')).toBe('comfortable')
    library.density.mode = 'compact'
    library.applyDensity()
    expect(document.documentElement.dataset.density).toBe('compact')
    expect(library.initDensity).toBeTypeOf('function')
  })
})
