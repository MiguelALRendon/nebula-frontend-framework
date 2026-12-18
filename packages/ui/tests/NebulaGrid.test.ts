import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaGrid from '../src/components/NebulaGrid.vue'
import { NebulaGrid as Exported } from '../src/index'

enableAutoUnmount(afterEach)

const style = (props: Record<string, unknown> = {}) => (mount(NebulaGrid, { props }).get('.grid').element as HTMLElement).style

describe('NebulaGrid', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaGrid)
  })

  it('por defecto es una columna con el gap 4', () => {
    const result = style()
    expect(result.gridTemplateColumns).toBe('repeat(1, minmax(0, 1fr))')
    expect(result.gap).toBe('var(--sp-4)')
  })

  it('columns numérico produce columnas iguales', () => {
    expect(style({ columns: 3 }).gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))')
  })

  it.each([
    [0, 1],
    [-2, 1],
    [2.9, 2],
    [Number.NaN, 1],
  ])('columns %s se acota a %s', (columns, expected) => {
    expect(style({ columns }).gridTemplateColumns).toBe(`repeat(${expected}, minmax(0, 1fr))`)
  })

  it('un número en texto cuenta como número de columnas', () => {
    expect(style({ columns: ' 4 ' }).gridTemplateColumns).toBe('repeat(4, minmax(0, 1fr))')
  })

  it('una plantilla en texto se respeta', () => {
    expect(style({ columns: '1fr 2fr' }).gridTemplateColumns).toBe('1fr 2fr')
  })

  it.each(['', '   ', 'url(x); color: red', '1fr}'])('la plantilla no válida %j vuelve a una columna', (columns) => {
    expect(style({ columns }).gridTemplateColumns).toBe('repeat(1, minmax(0, 1fr))')
  })

  it('minItemWidth genera auto-fill y manda sobre columns', () => {
    expect(style({ columns: 3, minItemWidth: '12rem' }).gridTemplateColumns).toBe('repeat(auto-fill, minmax(min(12rem, 100%), 1fr))')
  })

  it.each(['', '  ', '10px; x: y'])('un minItemWidth no válido %j se ignora', (minItemWidth) => {
    expect(style({ columns: 2, minItemWidth }).gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))')
  })

  it.each([
    [1, 'var(--sp-1)'],
    [9, 'var(--sp-9)'],
    [99, 'var(--sp-9)'],
  ])('gap %s produce %s', (gap, expected) => {
    expect(style({ gap }).gap).toBe(expected)
  })

  it('pinta el slot', () => {
    expect(
      mount(NebulaGrid, { slots: { default: '<b>x</b>' } })
        .find('b')
        .exists(),
    ).toBe(true)
  })
})
