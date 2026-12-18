import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaActivityFeed, { type FeedEvent } from '../src/components/NebulaActivityFeed.vue'
import { NebulaActivityFeed as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-10T12:00:00'))
})
afterEach(() => {
  vi.useRealTimers()
  setLocale('es')
  setRegion('mx')
})

const feed = (events: unknown, props: Record<string, unknown> = {}) => mount(NebulaActivityFeed, { props: { events: events as FeedEvent[], ...props } })
const headings = (view: ReturnType<typeof feed>) => view.findAll('h3').map((heading) => heading.text())

describe('NebulaActivityFeed', () => {
  it('sin eventos o con algo que no es lista muestra el texto vacío', () => {
    for (const value of [[], null, 'x']) {
      const view = feed(value)
      expect(view.find('.feed').exists()).toBe(false)
      expect(view.find('.empty').text()).toBe('Sin actividad')
    }
  })

  it('agrupa por día en orden descendente con Hoy y Ayer', () => {
    const view = feed([
      { id: 1, at: '2026-12-08T09:00:00', text: 'a' },
      { id: 2, at: '2026-12-10T08:00:00', text: 'b' },
      { id: 3, at: '2026-12-09T20:00:00', text: 'c' },
      { id: 4, at: '2026-12-10T11:00:00', text: 'd' },
    ])
    const [today, yesterday, older] = headings(view)
    expect([today, yesterday]).toEqual(['Hoy', 'Ayer'])
    expect(older).toContain('2026')
    expect(view.findAll('.day')).toHaveLength(3)
    expect(
      view
        .findAll('.day')[0]
        .findAll('.text')
        .map((node) => node.text()),
    ).toEqual(['d', 'b'])
  })

  it('las 23:59 y las 00:01 caen en días distintos', () => {
    const view = feed([
      { id: 1, at: new Date(2026, 11, 8, 23, 59), text: 'a' },
      { id: 2, at: new Date(2026, 11, 9, 0, 1), text: 'b' },
    ])
    expect(view.findAll('.day')).toHaveLength(2)
    expect(view.findAll('.day')[0].find('.text').text()).toBe('b')
  })

  it('una cadena de solo fecha cae el mismo día local', () => {
    const view = feed([{ id: 1, at: '2026-12-04', text: 'a' }])
    expect(headings(view)[0]).toContain('4')
  })

  it('descarta eventos sin fecha válida y no muta la prop', () => {
    const events = [{ id: 1, at: 'ayer', text: 'a' }, { id: 2, at: '2026-12-10T09:00:00', text: 'b' }, null, { id: 3, at: undefined, text: 'c' }]
    const copy = [...events]
    const view = feed(events)
    expect(view.findAll('.event')).toHaveLength(1)
    expect(events).toEqual(copy)
    expect(
      feed([{ id: 1, at: 'x', text: 'a' }])
        .find('.empty')
        .exists(),
    ).toBe(true)
  })

  it('cada evento lleva autor, texto y hora regional', () => {
    const view = feed([{ id: 1, at: '2026-12-10T09:05:00', actor: 'Ana', text: 'Aprobó el pedido' }])
    expect(view.find('.actor').text()).toBe('Ana')
    expect(view.find('.text').text()).toBe('Aprobó el pedido')
    expect(view.find('time').attributes('datetime')).toBe(new Date('2026-12-10T09:05:00').toISOString())
    expect(view.find('time').text()).toMatch(/09:05/)
    expect(
      feed([{ id: 1, at: '2026-12-10T09:05:00', text: 'x' }])
        .find('.actor')
        .exists(),
    ).toBe(false)
  })

  it('el texto con marcas se ve literal', () => {
    const view = feed([{ id: 1, at: '2026-12-10T09:05:00', text: '<img src=x onerror=alert(1)>' }])
    expect(view.find('img').exists()).toBe(false)
    expect(view.find('.text').text()).toBe('<img src=x onerror=alert(1)>')
  })

  it('el icono propio se pinta y uno desconocido cae al punto', () => {
    const view = feed([
      { id: 1, at: '2026-12-10T09:05:00', text: 'a', icon: 'check' },
      { id: 2, at: '2026-12-10T09:04:00', text: 'b', icon: 'no-existe' },
      { id: 3, at: '2026-12-10T09:03:00', text: 'c' },
    ])
    expect(view.findAll('.marker-ic')).toHaveLength(1)
    expect(view.findAll('.dot')).toHaveLength(2)
  })

  it('el slot event sustituye el contenido de cada evento', () => {
    const view = mount(NebulaActivityFeed, {
      props: { events: [{ id: 1, at: '2026-12-10T09:05:00', text: 'a' }] },
      slots: { event: '<template #event="{ event, index }"><b class="mine">{{ event.text }}{{ index }}</b></template>' },
    })
    expect(view.find('.mine').text()).toBe('a0')
    expect(view.find('.text').exists()).toBe(false)
  })

  it('el día cambia con la región y los textos con el idioma', () => {
    const events = [{ id: 1, at: '2026-12-04T09:05:00', text: 'a' }]
    const es = headings(feed(events))[0]
    expect(es).toContain('diciembre')
    setLocale('en')
    expect(headings(feed([{ id: 1, at: '2026-12-10T09:00:00', text: 'a' }]))[0]).toBe('Today')
    expect(headings(feed([{ id: 1, at: '2026-12-09T09:00:00', text: 'a' }]))[0]).toBe('Yesterday')
    expect(feed([]).find('.empty').text()).toBe('No activity')
    expect(headings(feed(events, { region: 'us' }))[0]).not.toBe(es)
  })

  it('se exporta desde la librería', () => {
    expect(Exported).toBe(NebulaActivityFeed)
  })
})
