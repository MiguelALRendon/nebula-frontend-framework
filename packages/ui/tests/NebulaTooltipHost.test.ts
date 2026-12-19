import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaTooltipHost from '../src/components/NebulaTooltipHost.vue'
import { defineComponent, h, ref, withDirectives } from 'vue'
import { createTooltipStore, NEBULA_TOOLTIP } from '../src/utils/tooltip'
import { closeTop, resetLayers } from '../src/utils/layers'
import { node } from './support/layers'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  document.body.innerHTML = ''
})

describe('NebulaTooltipHost y las capas', () => {
  it('el tooltip visible usa su token fijo y no entra en la pila', async () => {
    const store = createTooltipStore()
    mount(NebulaTooltipHost, { global: { provide: { [NEBULA_TOOLTIP as symbol]: store } }, attachTo: document.body })
    Object.assign(store.tip, { text: 'Ayuda', show: true })
    await flushPromises()
    expect(node('[role=tooltip]')!.style.zIndex).toBe('')
    expect(closeTop()).toBe(false)
  })
})

describe('NebulaTooltipHost no aplica a la densidad', () => {
  it('no es un objetivo táctil: no recibe el puntero y su relleno usa tokens', () => {
    expect(declaredIn('components/NebulaTooltipHost.vue', '.tip', 'pointer-events')).toBe('none')
    expect(declaredIn('components/NebulaTooltipHost.vue', '.tip', 'padding')).toBe('var(--sp-2) var(--sp-4)')
  })
})

describe('v-tooltip y el teclado (WCAG 1.4.13)', () => {
  const bound = () => {
    const store = createTooltipStore()
    const Probe = defineComponent({ render: () => withDirectives(h('button', 'Ayuda'), [[store.directive, 'Texto de ayuda']]) })
    const view = mount(Probe, { attachTo: document.body })
    return { store, button: view.find('button').element as HTMLButtonElement }
  }
  afterEach(() => vi.useRealTimers())

  it('al enfocar con teclado se muestra y Escape lo descarta sin quitar el foco', () => {
    vi.useFakeTimers()
    const { store, button } = bound()
    button.dispatchEvent(new FocusEvent('focus'))
    vi.advanceTimersByTime(400)
    expect(store.tip.show).toBe(true)
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(store.tip.show).toBe(false)
  })

  it('Escape antes de que venza el retardo evita que aparezca y otra tecla no lo cierra', () => {
    vi.useFakeTimers()
    const { store, button } = bound()
    button.dispatchEvent(new FocusEvent('focus'))
    vi.advanceTimersByTime(400)
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
    expect(store.tip.show).toBe(true)
    button.dispatchEvent(new FocusEvent('blur'))
    button.dispatchEvent(new FocusEvent('focus'))
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    vi.advanceTimersByTime(400)
    expect(store.tip.show).toBe(false)
  })

  it('con solo hover Escape del documento lo cierra y aria-describedby solo existe abierto', () => {
    vi.useFakeTimers()
    const { store, button } = bound()
    button.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(400)
    expect(store.tip.show).toBe(true)
    expect(button.getAttribute('aria-describedby')).toBe(store.tip.id)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(store.tip.show).toBe(false)
    expect(button.hasAttribute('aria-describedby')).toBe(false)
  })

  it('al actualizar el texto con el tooltip abierto lo refresca', async () => {
    vi.useFakeTimers()
    const store = createTooltipStore()
    const text = ref('uno')
    const Probe = defineComponent({ render: () => withDirectives(h('button', 'x'), [[store.directive, text.value]]) })
    const view = mount(Probe, { attachTo: document.body })
    view.find('button').element.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(400)
    text.value = 'dos'
    await view.vm.$nextTick()
    expect(store.tip.text).toBe('dos')
  })
})
