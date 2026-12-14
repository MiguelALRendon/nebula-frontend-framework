import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaCounterBadge from '../src/components/NebulaCounterBadge.vue'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

const read = (props: { value: number; max?: number; showZero?: boolean; label?: string }) => {
  const view = mount(NebulaCounterBadge, { props, slots: { default: '<button>x</button>' } })
  const textOf = (selector: string) => (view.find(selector).exists() ? view.find(selector).text() : null)
  return { view, bubble: textOf('.bubble'), spoken: textOf('.sr-only') }
}

describe('NebulaCounterBadge', () => {
  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('con %s no pinta burbuja ni texto', (value) => {
    expect(read({ value, showZero: true })).toMatchObject({ bubble: null, spoken: null })
  })

  it('con cero no pinta la burbuja pero conserva el texto accesible', () => {
    expect(read({ value: 0 })).toMatchObject({ bubble: null, spoken: '0 notificaciones' })
    expect(read({ value: 0, showZero: true }).bubble).toBe('0')
  })

  it.each([
    [1, '1', '1 notificación'],
    [98, '98', '98 notificaciones'],
    [99, '99', '99 notificaciones'],
    [100, '99+', '100 notificaciones'],
    [101, '99+', '101 notificaciones'],
  ])('con %i muestra %s y lee el valor real', (value, bubble, spoken) => {
    expect(read({ value })).toMatchObject({ bubble, spoken })
  })

  it('respeta max y el separador de miles de la región', () => {
    expect(read({ value: 1000, max: 999 }).bubble).toBe('999+')
    expect(read({ value: 1234, max: 9999 }).bubble).toBe('1,234')
  })

  it('label admite {n}, el inglés se traduce y el tono por defecto es error', () => {
    expect(read({ value: 3, label: 'Sin leer: {n}' }).spoken).toBe('Sin leer: 3')
    setLocale('en')
    const { view, spoken } = read({ value: 3 })
    expect(spoken).toBe('3 notifications')
    expect(view.classes()).toContain('t-error')
    expect(view.find('button').exists()).toBe(true)
    expect(view.find('.bubble').attributes('aria-hidden')).toBe('true')
  })
})
