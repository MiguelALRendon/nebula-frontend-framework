import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaCard from '../src/components/NebulaCard.vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaCard', () => {
  it('por defecto es tarjeta con padding y una columna, sin cabecera', () => {
    const w = mount(NebulaCard, { slots: { default: 'cuerpo' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['group', 'card', 'padded']))
    expect(w.classes()).not.toContain('flush')
    expect(w.attributes('style')).toContain('--cols: 1')
    expect(w.find('.g-head').exists()).toBe(false)
    expect(w.find('.g-body').text()).toBe('cuerpo')
  })

  it('con título, herramientas, variante simple, sin padding, flush y tres columnas', () => {
    const w = mount(NebulaCard, {
      props: { title: 'Resumen', variant: 'simple', padded: false, flush: true, columns: 3 },
      slots: { head: '<button>x</button>' },
    })
    expect(w.classes()).toEqual(expect.arrayContaining(['simple', 'flush']))
    expect(w.classes()).not.toContain('padded')
    expect(w.attributes('style')).toContain('--cols: 3')
    expect(w.find('h3').text()).toBe('Resumen')
    expect(w.find('.g-tools button').exists()).toBe(true)
  })

  it('solo con herramientas muestra la cabecera sin título', () => {
    const w = mount(NebulaCard, { slots: { head: '<i>t</i>' } })
    expect(w.find('.g-head').exists()).toBe(true)
    expect(w.find('h3').exists()).toBe(false)
  })
})

describe('NebulaCard densidad', () => {
  it.each([
    ['.padded.card', 'padding', 'var(--sp-6)'],
    ['.g-head', 'min-height', 'var(--h-control-sm)'],
    ['.g-head', 'margin-bottom', 'var(--sp-5)'],
    ['.g-body', 'gap', 'var(--sp-5) var(--sp-6)'],
  ])('%s declara %s con tokens', (selector, property, value) => {
    expect(declaredIn('components/NebulaCard.vue', selector, property)).toBe(value)
  })

  it('el relleno de la variante simple usa el mismo token', () => {
    const w = mount(NebulaCard, { props: { variant: 'simple' }, slots: { default: 'x' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['simple', 'padded']))
  })
})
