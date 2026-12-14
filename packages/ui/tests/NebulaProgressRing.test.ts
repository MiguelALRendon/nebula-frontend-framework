import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaProgressRing from '../src/components/NebulaProgressRing.vue'
import { setLocale } from '../src/utils/i18n'
import { formatNumber } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const ring = (props: { value: number; tone?: 'error'; size?: 'sm'; label?: string }) => mount(NebulaProgressRing, { props })
const percent = (value: number) => formatNumber(value, { style: 'percent', maximumFractionDigits: 0 })

describe('NebulaProgressRing', () => {
  it.each([
    [-5, 0],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    [0, 0],
    [50, 50],
    [100, 100],
    [150, 100],
  ])('value=%s se muestra como %i', (value, expected) => {
    const view = ring({ value })
    expect(view.attributes('aria-valuenow')).toBe(String(expected))
    expect(view.find('.value').text()).toBe(percent(expected / 100))
    expect(view.find('.arc').exists()).toBe(expected > 0)
    if (expected > 0) expect(view.find('.arc').attributes('stroke-dasharray')).toBe(`${expected} 100`)
  })

  it('declara la barra de progreso con nombre traducible, tono y tamaño', () => {
    const view = ring({ value: 10 })
    expect([view.attributes('role'), view.attributes('aria-valuemin'), view.attributes('aria-valuemax')]).toEqual(['progressbar', '0', '100'])
    expect(view.attributes('aria-label')).toBe('Progreso')
    expect(view.classes()).toEqual(expect.arrayContaining(['t-info', 's-md']))
    setLocale('en')
    expect(ring({ value: 10 }).attributes('aria-label')).toBe('Progress')
    const custom = ring({ value: 10, tone: 'error', size: 'sm', label: 'Carga de archivo' })
    expect(custom.attributes('aria-label')).toBe('Carga de archivo')
    expect(custom.classes()).toEqual(expect.arrayContaining(['t-error', 's-sm']))
  })
})
