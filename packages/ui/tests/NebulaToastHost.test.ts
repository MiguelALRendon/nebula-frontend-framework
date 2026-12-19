import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaToastHost from '../src/components/NebulaToastHost.vue'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import { createToastsStore, NEBULA_TOASTS } from '../src/stores/toasts'
import { closeTop, resetLayers } from '../src/utils/layers'
import { escape, node } from './support/layers'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  document.body.innerHTML = ''
})

const host = () => {
  const store = createToastsStore()
  const view = mount(NebulaToastHost, { global: { provide: { [NEBULA_TOASTS as symbol]: store } }, attachTo: document.body })
  return { store, view }
}

describe('NebulaToastHost y las capas', () => {
  it('un aviso no entra en la pila ni consume Escape', async () => {
    const dialog = mount(NebulaDialog, { props: { modelValue: true, title: 'Fondo' }, attachTo: document.body })
    const { store } = host()
    store.notify('info', 'encima')
    await flushPromises()
    expect(node('.host')!.style.zIndex).toBe('')
    await escape()
    expect(dialog.emitted('update:modelValue')).toEqual([[false]])
    expect(node('.host')!.textContent).toContain('encima')
  })

  it('sin otras superposiciones no hay nada que cerrar', async () => {
    host().store.notify('info', 'solo')
    await flushPromises()
    expect(closeTop()).toBe(false)
  })
})

describe('NebulaToastHost estados, densidad y punto móvil', () => {
  const FILE = 'components/NebulaToastHost.vue'

  it.each([
    ['success', 't-success'],
    ['info', 't-info'],
    ['warning', 't-warning'],
    ['error', 't-error'],
  ] as const)('el tono %s lleva clase, icono y título además del color', async (tone, className) => {
    const { store } = host()
    store.notify(tone, 'Título')
    await flushPromises()
    const toast = node('.toast')!
    expect(toast.classList.contains(className)).toBe(true)
    expect(toast.querySelector('svg')).not.toBeNull()
    expect(toast.querySelector('strong')!.textContent).toBe('Título')
    expect(toast.querySelector('.sub')).toBeNull()
  })

  it('con sub-estado el icono, el tono y el texto salen del catálogo', async () => {
    const { store } = host()
    store.notify('info', 'Pago', undefined, 5200, { substate: 'rechazado', history: false })
    await flushPromises()
    const toast = node('.toast')!
    expect(toast.classList.contains('t-error')).toBe(true)
    expect(toast.querySelector('.sub')!.textContent).toBe('Rechazado')
  })

  it('un sub-estado desconocido conserva el tono explícito y muestra su texto crudo', async () => {
    const { store } = host()
    store.notify('error', 'Raro', undefined, 5200, { substate: 'inventado', history: false })
    await flushPromises()
    const toast = node('.toast')!
    expect(toast.classList.contains('t-error')).toBe(true)
    expect(toast.querySelector('.sub')!.textContent).toBe('inventado')
  })

  it('un sub-estado vacío conserva el tono y no pinta texto', async () => {
    const { store } = host()
    store.notify('warning', 'Vacío', undefined, 5200, { substate: '', history: false })
    await flushPromises()
    const toast = node('.toast')!
    expect(toast.classList.contains('t-warning')).toBe(true)
    expect(toast.querySelector('.sub')).toBeNull()
  })

  it('cambia a móvil en 720 px y su ancho e icono salen de tokens', () => {
    expect(mediaWidths(FILE)).toEqual(['max-width: 720px'])
    expect(declaredIn(FILE, '.host', 'width')).toBe('min(var(--toast-w), calc(100vw - var(--sp-7)))')
    expect(declaredIn(FILE, '.ic', 'width')).toBe('var(--h-option)')
  })
})
