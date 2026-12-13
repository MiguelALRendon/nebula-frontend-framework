import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import NebulaSteps from '../src/components/NebulaSteps.vue'
import { NebulaSteps as exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

afterEach(() => setLocale('es'))

const steps = [
  { id: 'a', label: 'Cliente', description: 'Datos' },
  { id: 'b', label: 'Partidas' },
  { id: 'c', label: 'Pago' },
  { id: 'd', label: 'Resumen' },
]
const render = (current: number, list = steps) => mount(NebulaSteps, { props: { steps: list, current } })
const summary = (view: ReturnType<typeof render>) =>
  view.findAll('li').map((li) => [li.classes().join(' '), li.find('.st-state').exists() ? li.find('.st-state').text() : ''])

describe('NebulaSteps', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaSteps)
  })

  it('marca completados, el actual y los pendientes neutros', () => {
    const view = render(2)
    expect(summary(view)).toEqual([
      ['is-completed tone-success', 'completado'],
      ['is-completed tone-success', 'completado'],
      ['is-current tone-info', 'actual'],
      ['is-pending', ''],
    ])
    expect(view.findAll('[aria-current="step"]').map((li) => li.find('.st-label').text())).toEqual(['Pago'])
    expect(view.findAll('.st-marker svg')).toHaveLength(3)
    expect(view.findAll('.st-marker .n-num').map((node) => node.text())).toEqual(['4'])
    expect(view.find('.st-position').classes()).toContain('n-num')
    expect(view.find('.st-position').text()).toBe('Paso 1 de 4')
    expect(view.findAll('.st-description').map((node) => node.text())).toEqual(['Datos'])
  })

  it('el error gana a completado y a actual', () => {
    const view = render(
      1,
      steps.map((step, index) => ({ ...step, error: index < 2 })),
    )
    expect(summary(view).slice(0, 3)).toEqual([
      ['is-error tone-error', 'con error'],
      ['is-error tone-error', 'con error'],
      ['is-pending', ''],
    ])
    expect(view.findAll('[aria-current="step"]')).toHaveLength(1)
  })

  it.each([4, 9])('con current %i todos quedan completados sin paso actual', (current) => {
    const view = render(current)
    expect(summary(view).every(([classes]) => classes === 'is-completed tone-success')).toBe(true)
    expect(view.find('[aria-current]').exists()).toBe(false)
  })

  it('usa el diccionario en inglés', () => {
    setLocale('en')
    const view = render(1)
    expect(view.findAll('.st-position')[1].text()).toBe('Step 2 of 4')
    expect(view.findAll('.st-state').map((node) => node.text())).toEqual(['completed', 'current'])
  })
})
