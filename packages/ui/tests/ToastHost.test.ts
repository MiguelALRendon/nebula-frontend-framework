import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import ToastHost from '../src/components/ToastHost.vue'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import { createToastsStore, NEBULA_TOASTS } from '../src/stores/toasts'
import { closeTop, resetLayers } from '../src/utils/layers'
import { escape, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  document.body.innerHTML = ''
})

const host = () => {
  const store = createToastsStore()
  const view = mount(ToastHost, { global: { provide: { [NEBULA_TOASTS as symbol]: store } }, attachTo: document.body })
  return { store, view }
}

describe('ToastHost y las capas', () => {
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
