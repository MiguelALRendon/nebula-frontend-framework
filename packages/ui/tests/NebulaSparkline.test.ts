import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaSparkline from '../src/charts/NebulaSparkline.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { setLocale } from '../src/utils/i18n'
import { declaredIn } from './support/sfc-style'
import { resetChartWarnings } from '../src/utils/chartScale'

enableAutoUnmount(afterEach)

describe('NebulaSparkline', () => {
  const points = (data: number[]) => mount(NebulaSparkline, { props: { data } }).find('polyline').attributes('points')

  it('reparte los puntos a lo ancho y escala entre el mínimo y el máximo', () => {
    expect(points([10, 30, 20])).toBe('0,28 50,4 100,16')
  })

  it('una serie constante queda plana en la base sin dividir entre cero', () => {
    expect(points([7, 7])).toBe('0,28 100,28')
  })

  it('es decorativa para la tecnología de asistencia', () => {
    const w = mount(NebulaSparkline, { props: { data: [1, 2] } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.attributes('viewBox')).toBe('0 0 100 32')
  })
})

describe('NebulaSparkline datos raros', () => {
  it.each([
    ['vacía', []],
    ['un punto', [4]],
    ['con valores no numéricos', [1, Number.NaN, 3]],
    ['con infinitos', [Number.POSITIVE_INFINITY, 2]],
  ])('%s no produce NaN en los puntos', (_case, data) => {
    const w = mount(NebulaSparkline, { props: { data } })
    expect(w.find('polyline').attributes('points')).not.toContain('NaN')
  })

  it('un punto se dibuja como una línea a media altura', () => {
    expect(
      mount(NebulaSparkline, { props: { data: [4] } })
        .find('polyline')
        .attributes('points'),
    ).toBe('0,16 100,16')
  })

  it('el tamaño sale de los tokens de densidad', () => {
    expect(declaredIn('components/internal/SparkPlot.vue', '.sp', 'width')).toBe('var(--spark-w)')
    expect(declaredIn('components/internal/SparkPlot.vue', '.sp', 'height')).toBe('var(--spark-h)')
  })
})

describe('NebulaSparkline tono', () => {
  afterEach(() => setLocale('es'))

  it.each([
    ['up', 'success', 'trendup', 'Tendencia al alza'],
    ['down', 'error', 'trenddown', 'Tendencia a la baja'],
  ] as const)('«%s» usa el tono %s con icono y texto accesible', (tone, toneName, icon, text) => {
    const w = mount(NebulaSparkline, { props: { data: [1, 2], tone } })
    expect(w.classes()).toContain(`t-${toneName}`)
    expect(w.findComponent(NebulaIcon).props('name')).toBe(icon)
    expect(w.find('.sr-only').text()).toBe(text)
    expect(w.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('el texto sigue al idioma', async () => {
    setLocale('en')
    expect(
      mount(NebulaSparkline, { props: { data: [1, 2], tone: 'up' } })
        .find('.sr-only')
        .text(),
    ).toBe('Trending up')
  })

  it('un tono desconocido avisa y deja la minigráfica decorativa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const w = mount(NebulaSparkline, { props: { data: [1, 2], tone: 'otro' as never } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.find('.sr-only').exists()).toBe(false)
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('NebulaSparkline aviso de tono', () => {
  afterEach(() => setLocale('es'))

  it('un tono inválido avisa una vez en el idioma activo', () => {
    resetChartWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    setLocale('en')
    const props = { data: [1, 2], tone: 'sideways' as unknown as 'up' }
    mount(NebulaSparkline, { props })
    mount(NebulaSparkline, { props })
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('must be up or down')
    warn.mockRestore()
  })

  it('con un tono válido solo hay un trazo', () => {
    expect(mount(NebulaSparkline, { props: { data: [1, 2], tone: 'up' } }).findAll('polyline')).toHaveLength(1)
  })
})
