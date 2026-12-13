import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, type Component } from 'vue'
import NebulaLink from '../src/components/NebulaLink.vue'
import { NebulaLink as exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

afterEach(() => setLocale('es'))

const render = (props: Record<string, unknown>, attrs: Record<string, unknown> = {}) => mount(NebulaLink, { props, attrs, slots: { default: () => 'Ayuda' } })
const hidden = (view: ReturnType<typeof render>) => view.findAll('.sr-only').map((node) => node.text())

describe('NebulaLink', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaLink)
  })

  it('es un enlace interno sin indicadores', () => {
    const view = render({ href: '/ayuda' }, { class: 'propia', 'data-x': '1' })
    const link = view.find('a')
    expect(link.attributes('href')).toBe('/ayuda')
    expect(link.classes().sort()).toEqual(['n-link', 'propia'])
    expect(link.attributes('data-x')).toBe('1')
    expect(link.attributes('target')).toBeUndefined()
    expect(link.attributes('rel')).toBeUndefined()
    expect(view.find('svg').exists()).toBe(false)
    expect(hidden(view)).toEqual([])
  })

  it('con otro origen se marca externo y false lo anula', () => {
    const view = render({ href: 'https://ejemplo.test/a' })
    expect(view.find('svg').exists()).toBe(true)
    expect(hidden(view)).toEqual(['(enlace externo)'])
    expect(view.find('a').attributes('target')).toBeUndefined()
    const forced = render({ href: 'https://ejemplo.test/a', external: false })
    expect(forced.find('svg').exists()).toBe(false)
    expect(render({ href: '/a', external: true }).find('svg').exists()).toBe(true)
  })

  it('en pestaña nueva añade rel y el texto, también en un interno', () => {
    const view = render({ href: '/a', target: '_BLANK' })
    expect(view.find('a').attributes('rel')).toBe('noopener noreferrer')
    expect(hidden(view)).toEqual(['(abre en una pestaña nueva)'])
    expect(view.find('svg').exists()).toBe(false)
    expect(hidden(render({ href: 'https://ejemplo.test', target: '_blank' }))).toEqual(['(enlace externo)', '(abre en una pestaña nueva)'])
  })

  it.each([
    [undefined, 'me', 'me'],
    ['_blank', 'me', 'me noopener noreferrer'],
    ['_blank', 'noopener author', 'noopener author noreferrer'],
  ])('con target %s combina el rel %s del consumidor', (target, rel, expected) => {
    expect(render({ href: '/a', target }, { rel }).find('a').attributes('rel')).toBe(expected)
  })

  it('un href ejecutable no llega al DOM ni se marca externo', () => {
    const view = render({ href: 'javascript:alert(1)' })
    expect(view.find('a').attributes('href')).toBeUndefined()
    expect(view.find('svg').exists()).toBe(false)
  })

  it('el slot link sustituye el enlace y recibe atributos y contenido', () => {
    const view = mount(NebulaLink, {
      props: { href: 'https://ejemplo.test' },
      slots: {
        default: () => 'Ayuda',
        link: ({ attrs, content, external }: { attrs: Record<string, unknown>; content: Component; external: boolean }) =>
          h('button', { ...attrs, 'data-external': String(external) }, [h(content)]),
      },
    })
    expect(view.find('a').exists()).toBe(false)
    const button = view.find('button')
    expect(button.classes()).toContain('n-link')
    expect(button.attributes('data-external')).toBe('true')
    expect(button.text()).toBe('Ayuda (enlace externo)')
  })

  it('usa el diccionario en inglés', () => {
    setLocale('en')
    expect(hidden(render({ href: 'https://ejemplo.test', target: '_blank' }))).toEqual(['(external link)', '(opens in a new tab)'])
  })
})
