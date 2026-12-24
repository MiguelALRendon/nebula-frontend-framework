import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'

type Modules = {
  NebulaUI: typeof import('../src/plugin').NebulaUI
  density: typeof import('../src/stores/density').density
  theme: typeof import('../src/stores/theme').theme
  i18n: typeof import('../src/utils/i18n')
  region: typeof import('../src/utils/region')
  vTooltip: typeof import('../src/utils/tooltip').vTooltip
  vCtx: typeof import('../src/utils/ctx').vCtx
}

let m: Modules

beforeEach(async () => {
  vi.resetModules()
  localStorage.clear()
  for (const name of ['density', 'theme', 'motion']) delete document.documentElement.dataset[name]
  document.documentElement.removeAttribute('style')
  m = {
    NebulaUI: (await import('../src/plugin')).NebulaUI,
    density: (await import('../src/stores/density')).density,
    theme: (await import('../src/stores/theme')).theme,
    i18n: await import('../src/utils/i18n'),
    region: await import('../src/utils/region'),
    vTooltip: (await import('../src/utils/tooltip')).vTooltip,
    vCtx: (await import('../src/utils/ctx')).vCtx,
  }
})

afterEach(() => {
  vi.restoreAllMocks()
})

const install = (options?: Parameters<Modules['NebulaUI']['install']>[1]) => {
  const app = createApp({ render: () => null })
  if (options === undefined) app.use(m.NebulaUI)
  else app.use(m.NebulaUI, options)
  return app
}

describe('NebulaUI.install', () => {
  it.each([
    ['un valor desconocido', 'enorme'],
    ['una mayúscula', 'Compact'],
  ])('con densidad de %s queda en cómodo', (_, mode) => {
    install({ density: { mode: mode as never } })
    expect([m.density.mode, document.documentElement.dataset.density]).toEqual(['comfortable', 'comfortable'])
  })

  it.each(['fr', '', 'EN'])('con el idioma desconocido %j queda en español', (locale) => {
    m.i18n.setLocale('en')
    install({ locale: locale as never })
    expect(m.i18n.useI18n().locale).toBe('es')
  })

  it.each(['xx', '', 'US', '__proto__'])('con la región desconocida %j queda en México y avisa una vez', (region) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    m.region.setRegion('us')
    install({ region })
    expect([m.region.regionState.active, warn.mock.calls.length]).toEqual(['mx', 1])
  })

  it('sin la opción region no pisa la región ya elegida', () => {
    m.region.setRegion('ca')
    install({})
    expect(m.region.regionState.active).toBe('ca')
  })

  it('la opción region llega al formato regional sin tocar el idioma', () => {
    install({ region: 'us' })
    expect([m.region.regionState.active, m.region.formatDate('2026-11-20'), m.i18n.useI18n().locale]).toEqual(['us', '11/20/2026', 'es'])
  })

  it('sin la opción locale no pisa el idioma ya elegido', () => {
    m.i18n.setLocale('en')
    install({})
    expect(m.i18n.useI18n().locale).toBe('en')
  })

  it('sin opciones deja cómodo, español y el tema claro', () => {
    install()
    const { dataset } = document.documentElement
    expect([m.density.mode, dataset.density, m.i18n.useI18n().locale, dataset.theme, m.region.regionState.active]).toEqual([
      'comfortable',
      'comfortable',
      'es',
      'light',
      'mx',
    ])
  })

  it('la densidad guardada prevalece sobre la opción', () => {
    localStorage.setItem('erp-density', 'comfortable')
    install({ density: { storageKey: 'erp', mode: 'compact' } })
    expect(m.density.mode).toBe('comfortable')
  })

  it('la opción density llega al almacén, al documento y se guarda con su clave', async () => {
    install({ density: { storageKey: 'erp', mode: 'compact' } })
    expect([m.density.mode, document.documentElement.dataset.density]).toEqual(['compact', 'compact'])
    m.density.mode = 'comfortable'
    await nextTick()
    expect(localStorage.getItem('erp-density')).toBe('comfortable')
  })

  it('la opción locale llega al servicio de textos', () => {
    install({ locale: 'en' })
    expect([m.i18n.useI18n().locale, m.i18n.useI18n().t('nebula.datepicker.today')]).toEqual(['en', 'Today'])
  })

  it('la opción locale acepta ja y sin diccionario aportado cae al inglés', () => {
    install({ locale: 'ja' })
    expect([m.i18n.useI18n().locale, m.i18n.useI18n().t('nebula.datepicker.today')]).toEqual(['ja', 'Today'])
  })

  it('la opción theme llega al tema', () => {
    install({ theme: { mode: 'dark', hue: 200 } })
    expect([m.theme.mode, m.theme.hue, document.documentElement.dataset.theme]).toEqual(['dark', 200, 'dark'])
  })

  it('registra las directivas v-tooltip y v-ctx', () => {
    const app = install()
    expect(app.directive('tooltip')).toBe(m.vTooltip)
    expect(app.directive('ctx')).toBe(m.vCtx)
  })

  it('la librería exporta el mismo plugin', async () => {
    expect((await import('../src/index')).NebulaUI).toBe(m.NebulaUI)
  })
})
