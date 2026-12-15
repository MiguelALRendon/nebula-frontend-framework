import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import TooltipHost from '../src/components/TooltipHost.vue'
import { createTooltipStore, NEBULA_TOOLTIP } from '../src/utils/tooltip'
import { closeTop, resetLayers } from '../src/utils/layers'
import { node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  document.body.innerHTML = ''
})

describe('TooltipHost y las capas', () => {
  it('el tooltip visible usa su token fijo y no entra en la pila', async () => {
    const store = createTooltipStore()
    mount(TooltipHost, { global: { provide: { [NEBULA_TOOLTIP as symbol]: store } }, attachTo: document.body })
    Object.assign(store.tip, { text: 'Ayuda', show: true })
    await flushPromises()
    expect(node('[role=tooltip]')!.style.zIndex).toBe('')
    expect(closeTop()).toBe(false)
  })
})
