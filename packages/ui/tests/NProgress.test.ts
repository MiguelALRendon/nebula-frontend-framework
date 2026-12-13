import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NProgress from '../src/components/NProgress.vue'

enableAutoUnmount(afterEach)

const progress = (props: Record<string, unknown>) => mount(NProgress, { props: { value: 0, ...props } })

describe('NProgress', () => {
  it.each([
    [Number.NaN, '0'],
    [Number.POSITIVE_INFINITY, '0'],
    [-5, '0'],
    [140, '100'],
    [0, '0'],
    [42, '42'],
    [100, '100'],
  ])('valor %s se anuncia y se dibuja como %s', (value, shown) => {
    const w = progress({ value })
    expect(w.attributes('aria-valuenow')).toBe(shown)
    expect(w.find('.fill').attributes('style')).toBe(`width: ${shown}%;`)
  })

  it('es una barra de progreso con límites, nombre propio o por defecto', () => {
    expect(progress({}).attributes()).toMatchObject({ role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Progreso' })
    expect(progress({ label: 'Avance' }).attributes('aria-label')).toBe('Avance')
  })

  it('aplica tono y grosor', () => {
    expect(progress({}).classes()).toEqual(['prog', 't-primary'])
    expect(progress({ tone: 'error', thick: true }).classes()).toEqual(['prog', 't-error', 'thick'])
  })
})
