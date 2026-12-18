import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaStack from '../src/components/NebulaStack.vue'
import { NebulaStack as Exported } from '../src/index'

enableAutoUnmount(afterEach)

const style = (props: Record<string, unknown> = {}) =>
  (mount(NebulaStack, { props, slots: { default: '<i>a</i><i>b</i>' } }).get('.stack').element as HTMLElement).style

describe('NebulaStack', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaStack)
  })

  it('por defecto apila en vertical con el gap 4 y conserva el orden de los hijos', () => {
    const view = mount(NebulaStack, { slots: { default: '<i>a</i><i>b</i>' } })
    const root = view.get('.stack').element as HTMLElement
    expect(root.style.flexDirection).toBe('column')
    expect(root.style.gap).toBe('var(--sp-4)')
    expect(root.style.flexWrap).toBe('nowrap')
    expect(view.findAll('i').map((child) => child.text())).toEqual(['a', 'b'])
  })

  it('horizontal usa fila', () => {
    expect(style({ direction: 'horizontal' }).flexDirection).toBe('row')
  })

  it.each([
    [4, 'var(--sp-4)'],
    [0, 'var(--sp-1)'],
    [12, 'var(--sp-9)'],
    [Number.NaN, 'var(--sp-4)'],
    [2.4, 'var(--sp-2)'],
  ])('gap %s produce %s', (gap, expected) => {
    expect(style({ gap }).gap).toBe(expected)
  })

  it.each([
    ['start', 'flex-start'],
    ['center', 'center'],
    ['end', 'flex-end'],
    ['stretch', 'stretch'],
    ['baseline', 'baseline'],
  ])('align %s se traduce a %s', (align, expected) => {
    expect(style({ align }).alignItems).toBe(expected)
  })

  it.each([
    ['start', 'flex-start'],
    ['center', 'center'],
    ['end', 'flex-end'],
    ['between', 'space-between'],
    ['around', 'space-around'],
    ['evenly', 'space-evenly'],
  ])('justify %s se traduce a %s', (justify, expected) => {
    expect(style({ justify }).justifyContent).toBe(expected)
  })

  it('valores de alineación desconocidos no se aplican', () => {
    const result = style({ align: 'constructor', justify: 'toString' })
    expect(result.alignItems).toBe('')
    expect(result.justifyContent).toBe('')
  })

  it('wrap permite el salto de línea', () => {
    expect(style({ wrap: true }).flexWrap).toBe('wrap')
  })
})
