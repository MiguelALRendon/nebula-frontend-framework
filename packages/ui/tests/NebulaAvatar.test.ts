import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaAvatar from '../src/components/NebulaAvatar.vue'
import { sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaAvatar', () => {
  it('sin tamaño propio usa el token de densidad', () => {
    expect(mount(NebulaAvatar, { props: { name: 'Ana' } }).attributes('style')).toContain('--s: var(--avatar-size)')
  })

  it('un tamaño propio manda sobre el token', () => {
    expect(mount(NebulaAvatar, { props: { name: 'Ana', size: 50 } }).attributes('style')).toContain('--s: 50px')
  })

  it('un tono propio se aplica como matiz', () => {
    expect(mount(NebulaAvatar, { props: { name: 'Ana', hue: 20 } }).attributes('style')).toContain('--h: 20')
  })

  it('no es un objetivo táctil ni declara tamaños fijos', () => {
    expect(sfcStyle('components/NebulaAvatar.vue')).not.toMatch(/\bwidth: \d+px|\bheight: \d+px/)
  })

  it('muestra las dos primeras iniciales en mayúscula', () => {
    const w = mount(NebulaAvatar, { props: { name: 'valeria montoya ruiz' } })
    expect(w.text()).toBe('VM')
    expect(w.attributes('aria-label')).toBe('valeria montoya ruiz')
  })
})
