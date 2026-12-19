import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaLoader from '../src/components/NebulaLoader.vue'
import { declaredIn } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaLoader', () => {
  it('sin tamaño propio no fija medidas y las toma del token de densidad', () => {
    const w = mount(NebulaLoader)
    expect(w.attributes('style')).toBeUndefined()
    expect(w.attributes('width')).toBeUndefined()
    expect(declaredIn('components/NebulaLoader.vue', '.loader', 'width')).toBe('var(--loader-size)')
    expect(declaredIn('components/NebulaLoader.vue', '.loader', 'height')).toBe('var(--loader-size)')
  })

  it('un tamaño propio manda sobre el token', () => {
    expect(mount(NebulaLoader, { props: { size: 20 } }).attributes('style')).toContain('width: 20px')
  })

  it('cargando usa su etiqueta', () => {
    const w = mount(NebulaLoader)
    expect(w.attributes()).toMatchObject({ role: 'img', 'aria-label': 'Cargando' })
    expect(w.classes()).toContain('m-loading')
    expect(mount(NebulaLoader, { props: { label: 'Loading' } }).attributes('aria-label')).toBe('Loading')
  })

  it('en modo estático o hover se nombra como la marca', () => {
    expect(mount(NebulaLoader, { props: { mode: 'static' } }).attributes('aria-label')).toBe('Nébula')
    expect(mount(NebulaLoader, { props: { mode: 'hover' } }).classes()).toContain('m-hover')
  })
})
