import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaIcon', () => {
  it.each([0, -4, Number.NaN, Number.POSITIVE_INFINITY])('un tamaño no válido %s cae al de referencia', (size) => {
    expect(mount(NebulaIcon, { props: { name: 'check', size } }).attributes('width')).toBe('20')
  })

  it.each([0, -1, Number.NaN])('un trazo no válido %s cae al de referencia de 2.5', (stroke) => {
    expect(mount(NebulaIcon, { props: { name: 'check', stroke } }).attributes('stroke-width')).toBe('2.5')
  })

  it('no actúa como objetivo táctil: no declara alturas ni anchos mínimos', () => {
    expect(sfcStyle('components/NebulaIcon.vue')).not.toMatch(/min-(width|height)|--tap/)
  })

  it('es decorativo para la tecnología de asistencia', () => {
    expect(mount(NebulaIcon, { props: { name: 'check' } }).attributes('aria-hidden')).toBe('true')
  })

  it('respeta tamaño, trazo y relleno propios', () => {
    const w = mount(NebulaIcon, { props: { name: 'check', size: 30, stroke: 3, filled: true } })
    expect(w.attributes()).toMatchObject({ width: '30', 'stroke-width': '3' })
    expect(w.classes()).toEqual(expect.arrayContaining(['n-icon', 'is-filled']))
  })
})
