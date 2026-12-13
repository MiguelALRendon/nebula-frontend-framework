import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { NebulaEmptyState } from '../src'
import { setLocale } from '../src/utils/i18n'

afterEach(() => setLocale('es'))

describe('NebulaEmptyState', () => {
  it('sin props muestra el titulo de lista vacia, sin descripcion, accion ni rol', () => {
    const wrapper = mount(NebulaEmptyState)
    expect(wrapper.find('.title').text()).toBe('Sin elementos')
    expect(wrapper.find('.description').exists()).toBe(false)
    expect(wrapper.find('.action').exists()).toBe(false)
    expect(wrapper.attributes('role')).toBeUndefined()
  })

  it('cada variante tiene su titulo y su dibujo en ambos idiomas', () => {
    const drawings = new Set<string>()
    for (const [variant, es, en] of [
      ['empty', 'Sin elementos', 'No items'],
      ['no-results', 'Sin resultados', 'No results'],
      ['error', 'Algo salió mal', 'Something went wrong'],
    ] as const) {
      setLocale('es')
      const wrapper = mount(NebulaEmptyState, { props: { variant } })
      expect(wrapper.find('.title').text()).toBe(es)
      expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
      expect(wrapper.classes()).toContain(variant)
      drawings.add(wrapper.find('svg').html())
      setLocale('en')
      expect(mount(NebulaEmptyState, { props: { variant } }).find('.title').text()).toBe(en)
    }
    expect(drawings.size).toBe(3)
  })

  it('pinta titulo, descripcion y accion propios y anuncia cuando se pide', () => {
    const wrapper = mount(NebulaEmptyState, {
      props: { title: 'Sin facturas', description: 'Crea la primera', announce: true },
      slots: { action: '<button>Crear</button>' },
    })
    expect(wrapper.find('.title').text()).toBe('Sin facturas')
    expect(wrapper.find('.description').text()).toBe('Crea la primera')
    expect(wrapper.find('.action button').text()).toBe('Crear')
    expect(wrapper.attributes('role')).toBe('status')
  })
})
