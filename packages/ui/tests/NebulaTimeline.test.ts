import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaTimeline from '../src/components/NebulaTimeline.vue'
import NebulaTag from '../src/components/NebulaTag.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { NebulaTimeline as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'
import { registerRegion, setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

const AT = '2026-12-04T15:30:00'
const items = [
  { id: 1, type: 'create', title: 'Creado', at: AT, icon: 'plus' },
  { id: 2, type: 'comment', title: 'Comentario', description: 'Revisado', at: AT, icon: 'comment' },
  { id: 3, type: 'close', title: 'Cerrado', at: AT, icon: 'check' },
]
const timeline = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) => mount(NebulaTimeline, { props: { items, ...props }, slots })

describe('NebulaTimeline', () => {
  it('sin items o con un valor que no es lista muestra el texto vacío y no una lista', () => {
    for (const value of [[], null, 'x']) {
      const view = timeline({ items: value })
      expect(view.find('ol').exists()).toBe(false)
      expect(view.find('.empty').text()).toBe('Sin eventos')
    }
  })

  it('descarta elementos que no son objetos sin romper', () => {
    expect(timeline({ items: [null, 'x', items[0]] }).findAll('li')).toHaveLength(1)
  })

  it('un nodo por item en el orden recibido, con tipo e icono distintos', () => {
    const view = timeline()
    const nodes = view.findAll('li')
    expect(nodes.map((node) => node.attributes('data-type'))).toEqual(['create', 'comment', 'close'])
    expect(nodes.map((node) => node.findComponent(NebulaIcon).props('name'))).toEqual(['plus', 'comment', 'check'])
    expect(nodes.map((node) => node.find('.title').text())).toEqual(['Creado', 'Comentario', 'Cerrado'])
    expect(view.find('ol').attributes('aria-label')).toBe('Línea de tiempo')
  })

  it('un icono ausente o desconocido pinta el punto', () => {
    const view = timeline({
      items: [
        { id: 1, type: 'a', title: 'A', at: AT },
        { id: 2, type: 'b', title: 'B', at: AT, icon: 'no-existe' },
        { id: 3, type: 'c', title: 'C', at: AT, icon: 7 },
      ],
    })
    expect(view.findAll('.dot')).toHaveLength(3)
    expect(view.findAll('li').every((node) => !node.findComponent(NebulaIcon).exists())).toBe(true)
  })

  it('sin descripción no queda hueco', () => {
    const view = timeline()
    expect(view.findAll('.desc')).toHaveLength(1)
    expect(view.findAll('li')[1].find('.desc').text()).toBe('Revisado')
  })

  it('la hora va en time con datetime ISO y una fecha inválida no pinta time', () => {
    const view = timeline({
      items: [
        { id: 1, type: 'a', title: 'A', at: AT },
        { id: 2, type: 'b', title: 'B', at: 'ayer' },
        { id: 3, type: 'c', title: 'C', at: null },
        { id: 4, type: 'd', title: 'D', at: new Date(AT) },
      ],
    })
    const times = view.findAll('time')
    expect(times).toHaveLength(2)
    expect(times[0].attributes('datetime')).toBe(new Date(AT).toISOString())
    expect(times[0].classes()).toContain('n-num')
  })

  it('la fecha cambia con la región', () => {
    registerRegion({ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
    const base = timeline().find('time').text()
    setRegion('us')
    const us = timeline().find('time').text()
    expect(us).not.toBe(base)
    expect(timeline({ region: 'test-de' }).find('time').text()).toContain('04.12.2026')
  })

  it('el estado se pinta con NebulaTag: tono, sub-estado o texto propio', () => {
    const view = timeline({
      items: [
        { id: 1, type: 'a', title: 'A', at: AT, tone: 'warning' },
        { id: 2, type: 'b', title: 'B', at: AT, substate: 'aprobado' },
        { id: 3, type: 'c', title: 'C', at: AT, substate: 'inventado' },
        { id: 4, type: 'd', title: 'D', at: AT, tone: 'error', stateLabel: 'Falló' },
        { id: 5, type: 'e', title: 'E', at: AT },
      ],
    })
    const tags = view.findAllComponents(NebulaTag)
    expect(tags.map((tag) => tag.text())).toEqual(['Advertencia', 'Aprobado', 'inventado', 'Falló'])
    expect(tags.map((tag) => tag.props('tone'))).toEqual(['warning', 'success', 'info', 'error'])
    expect(tags.every((tag) => tag.props('icon') && tag.find('.ic').exists())).toBe(true)
    expect(view.findAll('.marker')[0].classes()).toContain('t-warning')
    expect(view.findAll('.marker')[4].classes()).toContain('neutral')
  })

  it('el slot item sustituye el contenido del nodo', () => {
    const view = mount(NebulaTimeline, {
      props: { items },
      slots: { item: '<template #item="{ item, index }"><b class="mine">{{ index }}-{{ item.type }}</b></template>' },
    })
    expect(view.findAll('.mine').map((node) => node.text())).toEqual(['0-create', '1-comment', '2-close'])
    expect(view.find('.title').exists()).toBe(false)
  })

  it('el texto vacío y la etiqueta salen en inglés', () => {
    setLocale('en')
    expect(timeline({ items: [] }).find('.empty').text()).toBe('No events')
    expect(timeline().find('ol').attributes('aria-label')).toBe('Timeline')
  })

  it('se exporta desde la librería', () => {
    expect(Exported).toBe(NebulaTimeline)
  })
})
