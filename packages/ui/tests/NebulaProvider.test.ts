import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaProvider from '../src/components/NebulaProvider.vue'
import { density, initDensity } from '../src/stores/density'
import NebulaDatePicker from '../src/components/NebulaDatePicker.vue'
import { createI18n, setLocale, useI18n } from '../src/utils/i18n'
import { registerRegion, regionState, setRegion } from '../src/utils/region'
import { provideI18n } from './support/echo-i18n'

enableAutoUnmount(afterEach)

const attribute = () => document.documentElement.dataset.density

describe('NebulaProvider y densidad', () => {
  beforeEach(() => {
    localStorage.clear()
    density.mode = 'comfortable'
    delete document.documentElement.dataset.density
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sin la prop no escribe el atributo', () => {
    mount(NebulaProvider)
    expect(attribute()).toBeUndefined()
  })

  it('sin la prop no pisa la densidad ya elegida', async () => {
    density.mode = 'compact'
    document.documentElement.dataset.density = 'compact'
    mount(NebulaProvider)
    await nextTick()
    expect([density.mode, attribute()]).toEqual(['compact', 'compact'])
  })

  it.each(['enorme', '', 'Compact', null])('una prop inválida %j cae a cómodo sin avisos de bucle', async (value) => {
    density.mode = 'compact'
    const error = vi.spyOn(console, 'error')
    mount(NebulaProvider, { props: { density: value as never } })
    await nextTick()
    expect([density.mode, attribute()]).toEqual(['comfortable', 'comfortable'])
    expect(error).not.toHaveBeenCalled()
  })

  it('sigue cambios repetidos de la prop, incluidos valores inválidos intermedios', async () => {
    const wrapper = mount(NebulaProvider, { props: { density: 'compact' } })
    const steps = [
      ['comfortable', 'comfortable'],
      ['compact', 'compact'],
      ['enorme', 'comfortable'],
      ['compact', 'compact'],
      ['otro', 'comfortable'],
      ['compact', 'compact'],
    ]
    for (const [value, expected] of steps) {
      await wrapper.setProps({ density: value as never })
      expect([value, density.mode, attribute()]).toEqual([value, expected, expected])
    }
  })

  it('mientras la prop está presente prevalece sobre cambios externos repetidos', async () => {
    mount(NebulaProvider, { props: { density: 'compact' } })
    for (let round = 0; round < 3; round++) {
      density.mode = 'comfortable'
      await nextTick()
      expect([density.mode, attribute()]).toEqual(['compact', 'compact'])
    }
  })

  it('al retirar la prop conserva el último modo y deja de imponerlo', async () => {
    const wrapper = mount(NebulaProvider, { props: { density: 'compact' } })
    await wrapper.setProps({ density: undefined })
    expect([density.mode, attribute()]).toEqual(['compact', 'compact'])
    density.mode = 'comfortable'
    await nextTick()
    expect(density.mode).toBe('comfortable')
  })

  it('empieza a fijar la densidad cuando la prop aparece después del montaje', async () => {
    const wrapper = mount(NebulaProvider)
    await wrapper.setProps({ density: 'compact' })
    expect(attribute()).toBe('compact')
  })

  it('tras desmontarse deja de imponer su densidad', async () => {
    const wrapper = mount(NebulaProvider, { props: { density: 'compact' } })
    wrapper.unmount()
    density.mode = 'comfortable'
    await nextTick()
    expect(density.mode).toBe('comfortable')
  })

  it('una prop presente reemplaza la preferencia guardada y la actualiza', async () => {
    localStorage.setItem('provider-density', 'compact')
    initDensity({ storageKey: 'provider' })
    mount(NebulaProvider, { props: { density: 'comfortable' } })
    await nextTick()
    expect(attribute()).toBe('comfortable')
    expect(localStorage.getItem('provider-density')).toBe('comfortable')
  })

  it('la prop no cambia el marcado visible', () => {
    const plain = mount(NebulaProvider, { slots: { default: '<p>contenido</p>' } }).html()
    const dense = mount(NebulaProvider, { props: { density: 'compact' }, slots: { default: '<p>contenido</p>' } }).html()
    expect(plain).toContain('contenido')
    expect(dense).toBe(plain)
  })

  it('sin fondo ambiental no lo dibuja', () => {
    expect(
      mount(NebulaProvider, { props: { ambient: false } })
        .find('.ambient')
        .exists(),
    ).toBe(false)
  })

  it('con compacto fija data-density en el documento y conserva el fondo ambiental', () => {
    const wrapper = mount(NebulaProvider, { props: { density: 'compact' } })
    expect(attribute()).toBe('compact')
    expect(wrapper.find('.ambient').exists()).toBe(true)
  })
})

describe('NebulaProvider e idioma', () => {
  const locale = () => useI18n().locale
  const withPicker = (props: Record<string, unknown> = {}, provide: Record<symbol, unknown> = {}) =>
    mount(NebulaProvider, { props, slots: { default: () => h(NebulaDatePicker, { today: '2026-03-15' }) }, global: { stubs: { teleport: true }, provide } })

  beforeEach(() => {
    setLocale('es')
  })
  afterEach(() => {
    setLocale('es')
  })

  it('sin la prop no pisa el idioma ya elegido', () => {
    setLocale('en')
    const wrapper = withPicker()
    expect([locale(), wrapper.find('.val').text()]).toEqual(['en', 'Pick a date'])
  })

  it('la prop locale acepta ja y el selector cae al inglés mientras la aplicación no aporte textos', async () => {
    const wrapper = withPicker({ locale: 'ja' })
    await nextTick()
    expect([locale(), wrapper.find('.val').text()]).toEqual(['ja', 'Pick a date'])
  })

  it.each(['fr', '', 'EN', null])('una prop inválida %j cae a español', (value) => {
    setLocale('en')
    const wrapper = withPicker({ locale: value as never })
    expect(locale()).toBe('es')
    return nextTick().then(() => expect(wrapper.find('.val').text()).toBe('Elegir fecha'))
  })

  it('en el primer pintado sus hijos ya hablan el idioma pedido', () => {
    expect(withPicker({ locale: 'en' }).find('.val').text()).toBe('Pick a date')
  })

  it('sigue cambios repetidos con un calendario abierto', async () => {
    const wrapper = withPicker({ locale: 'es' })
    await wrapper.find('button.control').trigger('click')
    const today = () => wrapper.find('.cal footer button').text()
    const seen = [today()]
    for (const value of ['en', 'fr', 'en', 'es']) {
      await wrapper.setProps({ locale: value as never })
      seen.push(today())
    }
    expect(seen).toEqual(['Hoy', 'Today', 'Hoy', 'Today', 'Hoy'])
  })

  it('empieza a fijar el idioma cuando la prop aparece después del montaje', async () => {
    const wrapper = withPicker()
    await wrapper.setProps({ locale: 'en' })
    expect(wrapper.find('.val').text()).toBe('Pick a date')
  })

  it('al retirar la prop conserva el último idioma y deja de imponerlo', async () => {
    const wrapper = withPicker({ locale: 'en' })
    await wrapper.setProps({ locale: undefined })
    expect(locale()).toBe('en')
    setLocale('es')
    await nextTick()
    expect(locale()).toBe('es')
  })

  it('una instancia inyectada por la aplicación no la sustituye la prop', () => {
    const wrapper = withPicker({ locale: 'en' }, provideI18n(createI18n({ locale: 'es' })))
    expect([locale(), wrapper.find('.val').text()]).toEqual(['en', 'Elegir fecha'])
  })

  it('fijar el idioma no toca la densidad', () => {
    delete document.documentElement.dataset.density
    withPicker({ locale: 'en' })
    expect(attribute()).toBeUndefined()
  })

  it('con la prop en inglés los textos globales quedan en inglés', () => {
    mount(NebulaProvider, { props: { locale: 'en' } })
    expect(useI18n().t('nebula.common.cancel')).toBe('Cancel')
  })
})

describe('NebulaProvider y región', () => {
  const withPicker = (props: Record<string, unknown> = {}) =>
    mount(NebulaProvider, {
      props,
      slots: { default: () => h(NebulaDatePicker, { today: '2026-03-15', modelValue: '2026-03-15' }) },
      global: { stubs: { teleport: true } },
    })
  type Wrapper = ReturnType<typeof withPicker>
  const first = (wrapper: Wrapper) => wrapper.find('[role=columnheader]').text()

  beforeEach(() => {
    setLocale('es')
    setRegion('mx')
  })
  afterEach(() => {
    vi.restoreAllMocks()
    setLocale('es')
    setRegion('mx')
  })

  it('sin la prop no pisa la región ya elegida', async () => {
    setRegion('us')
    withPicker()
    await nextTick()
    expect(regionState.active).toBe('us')
  })

  it.each(['provider-xx', '', 'US', '__proto__', null])('una prop desconocida %j cae a México', (value) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    setRegion('us')
    withPicker({ region: value as never })
    expect(regionState.active).toBe('mx')
  })

  it('una prop desconocida avisa una sola vez aunque se repita', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = withPicker({ region: 'provider-once' })
    await wrapper.setProps({ region: 'us' })
    await wrapper.setProps({ region: 'provider-once' })
    withPicker({ region: 'provider-once' })
    expect(warn.mock.calls.filter(([text]) => String(text).includes('provider-once'))).toHaveLength(1)
  })

  it('en el primer pintado sus hijos ya usan la región pedida', () => {
    expect(withPicker({ region: 'us' }).find('.val').text()).toBe('15 de marzo de 2026')
    expect(regionState.active).toBe('us')
  })

  it('sigue cambios repetidos con un calendario abierto', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = withPicker({ region: 'mx' })
    await wrapper.find('button.control').trigger('click')
    const seen = [first(wrapper)]
    for (const value of ['us', 'provider-yy', 'ca', 'mx']) {
      await wrapper.setProps({ region: value })
      seen.push(first(wrapper))
    }
    expect(seen).toEqual(['L', 'D', 'L', 'D', 'L'])
  })

  it('aplica una región que se registra después del montaje', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    withPicker({ region: 'provider-late' })
    expect(regionState.active).toBe('mx')
    registerRegion({ id: 'provider-late', locale: 'es-PE', currency: 'PEN', firstDayOfWeek: 0 })
    await nextTick()
    expect(regionState.active).toBe('provider-late')
  })

  it('al retirar la prop conserva la última región y deja de imponerla', async () => {
    const wrapper = withPicker({ region: 'us' })
    await wrapper.setProps({ region: undefined })
    expect(regionState.active).toBe('us')
    setRegion('ca')
    await nextTick()
    expect(regionState.active).toBe('ca')
  })

  it('tras desmontarse deja de seguir su prop', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = withPicker({ region: 'provider-gone' })
    wrapper.unmount()
    registerRegion({ id: 'provider-gone', locale: 'es-PE', currency: 'PEN', firstDayOfWeek: 0 })
    await nextTick()
    expect(regionState.active).toBe('mx')
  })

  it('empieza a fijar la región cuando la prop aparece, sin tocar el idioma', async () => {
    setLocale('en')
    const wrapper = withPicker()
    await wrapper.setProps({ region: 'us' })
    expect([regionState.active, useI18n().locale, wrapper.find('.val').text()]).toEqual(['us', 'en', 'March 15, 2026'])
  })
})

describe('NebulaProvider y la densidad', () => {
  it('expone el modo de densidad al documento y a los hijos', async () => {
    const w = mount(NebulaProvider, { props: { ambient: false, density: 'compact' }, slots: { default: () => h('span', 'hijo') } })
    await nextTick()
    expect(document.documentElement.dataset.density).toBe('compact')
    expect(w.text()).toContain('hijo')
    await w.setProps({ density: 'comfortable' })
    await nextTick()
    expect(document.documentElement.dataset.density).toBe('comfortable')
  })
})
