import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaProgress from '../src/components/NebulaProgress.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { setLocale } from '../src/utils/i18n'
import { declaredIn } from './support/sfc-style'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const progress = (props: Record<string, unknown>) => mount(NebulaProgress, { props: { value: 0, ...props } })
const bar = (w: ReturnType<typeof progress>) => w.find('[role=progressbar]')

describe('NebulaProgress', () => {
  it.each([
    [Number.NaN, '0'],
    [Number.POSITIVE_INFINITY, '100'],
    [Number.NEGATIVE_INFINITY, '0'],
    [-5, '0'],
    [140, '100'],
    [0, '0'],
    [42, '42'],
    [100, '100'],
  ])('valor %s se anuncia y se dibuja como %s', (value, shown) => {
    const w = progress({ value })
    expect(bar(w).attributes('aria-valuenow')).toBe(shown)
    expect(w.find('.fill').attributes('style')).toBe(`width: ${shown}%;`)
  })

  it('es una barra de progreso con límites, nombre propio o por defecto', () => {
    expect(bar(progress({})).attributes()).toMatchObject({ role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Progreso' })
    expect(bar(progress({ label: 'Avance' })).attributes('aria-label')).toBe('Avance')
  })

  it('aplica tono y grosor', () => {
    expect(bar(progress({})).classes()).toEqual(['prog', 't-primary'])
    expect(bar(progress({ tone: 'error', thick: true })).classes()).toEqual(['prog', 't-error', 'thick'])
  })
})

describe('NebulaProgress estados', () => {
  it('primary es énfasis sin estado: no pinta icono ni texto', () => {
    const w = progress({ tone: 'primary' })
    expect(w.find('[data-progress-state]').exists()).toBe(false)
    expect(bar(w).attributes('aria-valuetext')).toBeUndefined()
  })

  it.each([
    ['warning', 'warning', 'Advertencia'],
    ['error', 'error', 'Error'],
    ['success', 'success', 'Éxito'],
  ])('el tono %s pinta icono %s y texto «%s» además del color', (tone, icon, text) => {
    const w = progress({ tone, value: 30 })
    const state = w.find('[data-progress-state]')
    expect(state.findComponent(NebulaIcon).props('name')).toBe(icon)
    expect(state.text()).toBe(text)
    expect(bar(w).attributes('aria-valuetext')).toBe(`30 % · ${text}`)
  })

  it('el texto del estado sigue al idioma', async () => {
    const w = progress({ tone: 'error' })
    setLocale('en')
    await w.vm.$nextTick()
    expect(w.find('[data-progress-state] .sr-only').text()).toBe('Error')
    setLocale('en')
    expect(bar(progress({ tone: 'warning' })).attributes('aria-valuetext')).toBe('0 % · Warning')
  })

  it('un tono desconocido no pinta estado', () => {
    expect(progress({ tone: 'neutral' }).find('[data-progress-state]').exists()).toBe(false)
  })
})

describe('NebulaProgress densidad', () => {
  it('el alto sale de los tokens de densidad, también el grueso', () => {
    expect(declaredIn('components/NebulaProgress.vue', '.prog', 'height')).toBe('var(--h-bar)')
    expect(declaredIn('components/NebulaProgress.vue', '.thick', 'height')).toBe('var(--h-bar-thick)')
  })
})
