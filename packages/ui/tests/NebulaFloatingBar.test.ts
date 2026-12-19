import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaFloatingBar from '../src/components/NebulaFloatingBar.vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { closeTop } from '../src/utils/layers'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaFloatingBar', () => {
  it('muestra la barra de acciones con su contenido solo cuando se pide', async () => {
    const wrapper = mount(NebulaFloatingBar, { props: { show: false }, slots: { default: '<button>Eliminar</button>' }, global: { stubs: { teleport: true } } })
    expect(wrapper.find('[role=toolbar]').exists()).toBe(false)
    await wrapper.setProps({ show: true })
    const bar = wrapper.find('[role=toolbar]')
    expect(bar.attributes('aria-label')).toBe('Acciones sobre la selección')
    expect(bar.text()).toBe('Eliminar')
  })
})

describe('NebulaFloatingBar y las capas', () => {
  it('usa el token fijo de barras y no entra en la pila', () => {
    mount(NebulaFloatingBar, { props: { show: true }, attachTo: document.body })
    expect(closeTop()).toBe(false)
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaFloatingBar.vue'), 'utf8')).toContain('z-index: var(--z-bar);')
  })
})

describe('NebulaFloatingBar densidad y punto móvil', () => {
  const FILE = 'components/NebulaFloatingBar.vue'

  it('cambia a móvil en 720 px, igual que el resto del sistema', () => {
    expect(mediaWidths(FILE)).toEqual(['max-width: 720px'])
  })

  it('el alto mínimo y el relleno salen de los tokens de densidad', () => {
    expect(declaredIn(FILE, '.bar', 'min-height')).toBe('var(--h-control)')
    expect(declaredIn(FILE, '.bar', 'padding')).toBe('var(--sp-3) var(--sp-4) var(--sp-3) var(--sp-6)')
    expect(sfcStyle(FILE)).not.toMatch(/\b(padding|bottom|gap):\s*\d+px/)
  })
})
