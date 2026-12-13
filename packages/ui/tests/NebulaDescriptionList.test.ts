import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { NebulaDescriptionList } from '../src'
import type { DescriptionItem } from '../src'

const items: DescriptionItem[] = [
  { term: 'Cliente', value: 'Norte' },
  { term: 'Unidades', value: 1200 },
  { term: 'Importe', value: '$10.00', numeric: true },
  { term: 'Codigo', value: 7, numeric: false },
  { term: 'Fecha', value: 'hoy' },
  { term: 'Fecha', value: 'ayer' },
]
const viewport = (width: number) => (window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })
const dl = (props: Record<string, unknown> = {}) => mount(NebulaDescriptionList, { props: { items, ...props } })
const cols = (wrapper: ReturnType<typeof dl>) => (wrapper.element as HTMLElement).style.getPropertyValue('--cols')

afterEach(() => viewport(1024))

describe('NebulaDescriptionList', () => {
  it('sin pares deja una lista vacia', () => {
    expect(dl({ items: [] }).findAll('dt')).toHaveLength(0)
  })

  it('en movil colapsa a una columna', () => {
    viewport(360)
    expect(cols(dl({ columns: 3 }))).toBe('1')
  })

  it('alinea como cifra solo los valores numericos', () => {
    expect(
      dl()
        .findAll('dd')
        .map((value) => value.classes().includes('n-num')),
    ).toEqual([false, true, true, false, false, false])
  })

  it('admite valores ricos por slot', () => {
    const wrapper = mount(NebulaDescriptionList, {
      props: { items },
      slots: { value: '<template #value="{ item, index }">{{ index }}-{{ item.term }}</template>' },
    })
    expect(wrapper.findAll('dd')[1].text()).toBe('1-Unidades')
  })

  it('pinta una columna por defecto y tres cuando se piden', () => {
    expect(cols(dl())).toBe('1')
    const wrapper = dl({ columns: 3 })
    expect(wrapper.element.tagName).toBe('DL')
    expect(cols(wrapper)).toBe('3')
    expect(wrapper.findAll('dt').map((term) => term.text())).toEqual(items.map((item) => item.term))
    expect(wrapper.findAll('dd')[0].text()).toBe('Norte')
  })
})
