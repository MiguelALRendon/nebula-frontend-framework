import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { NebulaFormSection } from '../src'

const section = (props: Record<string, unknown> = {}) => mount(NebulaFormSection, { props: { title: 'Datos', ...props }, slots: { default: '<input />' } })

describe('NebulaFormSection', () => {
  it('nombra la sección con su encabezado y pinta el slot', () => {
    const wrapper = section()
    const heading = wrapper.find('h3')
    expect(heading.text()).toBe('Datos')
    expect(wrapper.find('section').attributes('aria-labelledby')).toBe(heading.attributes('id'))
    expect(wrapper.find('.fs-grid input').exists()).toBe(true)
  })

  it.each([
    [undefined, 'cols-1'],
    [1, 'cols-1'],
    [2, 'cols-2'],
    [3, 'cols-3'],
    [0, 'cols-1'],
    [-2, 'cols-1'],
    [4, 'cols-3'],
    [2.6, 'cols-2'],
    [Number.NaN, 'cols-1'],
  ])('con columns=%s usa %s', (columns, expected) => {
    expect(section({ columns }).find('.fs-grid').classes()).toContain(expected)
  })

  it('oculta la descripción por defecto', () => {
    expect(section({ description: 'Texto' }).find('.fs-description').exists()).toBe(false)
  })

  it('muestra la descripción solo si se pide y existe', () => {
    expect(section({ description: 'Texto', showDescription: true }).find('.fs-description').text()).toBe('Texto')
    expect(section({ showDescription: true }).find('.fs-description').exists()).toBe(false)
  })
})
