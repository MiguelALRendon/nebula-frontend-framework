import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { NebulaAutosaveIndicator, type AutosaveStatus } from '../src'
import { icons, registerIcons } from '../src/icons'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'
import { resolveStatus } from '../src/utils/status'

const indicator = (props: Record<string, unknown>) => mount(NebulaAutosaveIndicator, { props: props as { status: AutosaveStatus } })
const savedAt = new Date(2026, 11, 13, 14, 5)
const regions = (wrapper: VueWrapper) => [wrapper.find('[role=status]').text(), wrapper.find('[role=alert]').text()]

afterEach(() => {
  setLocale('es')
  setRegion('mx')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('NebulaAutosaveIndicator', () => {
  it.each([
    ['saving', 'guardando', ['Guardando', '']],
    ['saved', 'guardado', ['Guardado', '']],
    ['error', 'fallido', ['', 'Error al guardar']],
  ])('en %s muestra el tono y el icono de %s con su texto', (status, id, texts) => {
    const definition = resolveStatus(id)
    const Expected = icons[definition.icon as keyof typeof icons]
    const wrapper = indicator({ status })
    expect(regions(wrapper)).toEqual(texts)
    expect(wrapper.find('.as-state').classes()).toContain(`is-${definition.tone}`)
    expect(wrapper.findComponent(Expected).exists()).toBe(true)
    expect(wrapper.find('.as-state svg.n-icon').exists()).toBe(true)
  })

  it.each(['idle', 'otro', 'toString'])('en %s deja las regiones vivas vacías', (status) => {
    const wrapper = indicator({ status, savedAt })
    expect(regions(wrapper)).toEqual(['', ''])
    expect(wrapper.find('svg').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('no pinta nada desactivado', () => {
    expect(indicator({ status: 'error', enabled: false }).find('*').exists()).toBe(false)
  })

  it('mantiene separadas las regiones status y alert', () => {
    const wrapper = indicator({ status: 'error' })
    expect(wrapper.find('[role=status]').attributes('aria-live')).toBe('polite')
    expect(wrapper.find('[role=status] [role=alert]').exists()).toBe(false)
    expect(wrapper.find('[role=alert] [role=status]').exists()).toBe(false)
    expect(wrapper.find('[role=alert] button').exists()).toBe(false)
  })

  it('ofrece reintentar solo en error y emite retry', async () => {
    const wrapper = indicator({ status: 'saved' })
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.setProps({ status: 'error' })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('muestra la hora solo en guardado y con una fecha válida', async () => {
    const wrapper = indicator({ status: 'saved', savedAt })
    expect(wrapper.find('time').attributes('datetime')).toBe(savedAt.toISOString())
    expect(wrapper.find('time').classes()).toContain('n-num')
    await wrapper.setProps({ status: 'saving' })
    expect(wrapper.find('time').exists()).toBe(false)
    await wrapper.setProps({ status: 'saved', savedAt: new Date('x') })
    expect(wrapper.find('time').exists()).toBe(false)
    await wrapper.setProps({ savedAt: undefined })
    expect(wrapper.find('time').exists()).toBe(false)
  })

  it.each([
    ['mx', 'es-MX', 'h23'],
    ['us', 'en-US', 'h12'],
    ['ca', 'en-CA', 'h12'],
  ] as const)('escribe la hora según la región %s', async (region, locale, hourCycle) => {
    const wrapper = indicator({ status: 'saved', savedAt })
    setRegion(region)
    await nextTick()
    const expected = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle }).format(savedAt)
    expect(wrapper.find('time').element.textContent).toBe(expected)
  })

  it('traduce estados y reintento', async () => {
    const wrapper = indicator({ status: 'error' })
    setLocale('en')
    await nextTick()
    expect(wrapper.find('[role=alert]').text()).toBe('Save failed')
    expect(wrapper.find('button').text()).toBe('Retry')
    await wrapper.setProps({ status: 'saving' })
    expect(wrapper.find('[role=status]').text()).toBe('Saving')
    await wrapper.setProps({ status: 'saved' })
    expect(wrapper.find('.as-label').text()).toBe('Saved')
  })

  it('usa un icono sustituido con registerIcons antes de montar', () => {
    const name = resolveStatus('guardando').icon as keyof typeof icons
    const original = icons[name]
    registerIcons({ [name]: () => h('svg', { class: 'animado' }) })
    expect(indicator({ status: 'saving' }).find('svg.animado').exists()).toBe(true)
    registerIcons({ [name]: original })
  })

  it('no usa red ni almacenamiento en ningún estado (AC-014.3)', async () => {
    const fetchSpy = vi.fn()
    const beacon = vi.fn()
    const open = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    vi.stubGlobal('indexedDB', { open })
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true })
    const send = vi.spyOn(XMLHttpRequest.prototype, 'send')
    const store = vi.spyOn(Storage.prototype, 'setItem')
    const wrapper = indicator({ status: 'idle', savedAt })
    for (const status of ['saving', 'saved', 'error'] as const) await wrapper.setProps({ status })
    await wrapper.find('button').trigger('click')
    for (const spy of [fetchSpy, beacon, open, send, store]) expect(spy).not.toHaveBeenCalled()
  })
})
