import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import FloatingBar from '../src/components/FloatingBar.vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { closeTop } from '../src/utils/layers'

enableAutoUnmount(afterEach)

describe('FloatingBar', () => {
  it('muestra la barra de acciones con su contenido solo cuando se pide', async () => {
    const wrapper = mount(FloatingBar, { props: { show: false }, slots: { default: '<button>Eliminar</button>' }, global: { stubs: { teleport: true } } })
    expect(wrapper.find('[role=toolbar]').exists()).toBe(false)
    await wrapper.setProps({ show: true })
    const bar = wrapper.find('[role=toolbar]')
    expect(bar.attributes('aria-label')).toBe('Acciones sobre la selección')
    expect(bar.text()).toBe('Eliminar')
  })
})

describe('FloatingBar y las capas', () => {
  it('usa el token fijo de barras y no entra en la pila', () => {
    mount(FloatingBar, { props: { show: true }, attachTo: document.body })
    expect(closeTop()).toBe(false)
    expect(readFileSync(resolve(__dirname, '../src/components/FloatingBar.vue'), 'utf8')).toContain('z-index: var(--z-bar);')
  })
})
