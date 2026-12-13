import { describe, expect, it } from 'vitest'
import {
  ancestorsOf,
  containsId,
  filterNav,
  flattenNav,
  hiddenByDepth,
  isNavigable,
  NAV_MAX_DEPTH,
  visibleChildren,
  type NavGroup,
} from '../src/utils/shell/nav'

const groups: NavGroup[] = [
  { label: 'General', items: [{ id: 'home', label: 'Inicio' }] },
  {
    label: 'Análisis',
    items: [
      {
        id: 'informes',
        label: 'Informes',
        children: [
          {
            id: 'fin',
            label: 'Financieros',
            children: [{ id: 'ing', label: 'Ingresos mensuales', children: [{ id: 'cuarto', label: 'Detalle oculto' }] }],
          },
          { id: 'op', label: 'Operativos' },
        ],
      },
    ],
  },
]
const informes = groups[1].items[0]
const labels = (result: NavGroup[]) => flattenNav(result.flatMap((group) => group.items)).map(({ item }) => item.label)

describe('nav', () => {
  it('limita la profundidad a tres niveles', () => {
    expect(NAV_MAX_DEPTH).toBe(3)
    expect(labels(groups)).toEqual(['Inicio', 'Informes', 'Financieros', 'Ingresos mensuales', 'Operativos'])
    expect(visibleChildren(informes.children![0].children![0], 3)).toEqual([])
    expect(hiddenByDepth(groups)).toEqual(['cuarto'])
    expect(hiddenByDepth([])).toEqual([])
  })

  it('un agrupador no es navegable y una hoja sí, salvo que se diga', () => {
    expect(isNavigable(informes, 1)).toBe(false)
    expect(isNavigable({ ...informes, navigable: true }, 1)).toBe(true)
    expect(isNavigable(groups[0].items[0], 1)).toBe(true)
    expect(isNavigable({ id: 'x', label: 'X', navigable: false }, 1)).toBe(false)
    expect(isNavigable(informes.children![0].children![0], 3)).toBe(true)
  })

  it('busca en la rama completa sin reaccionar a mayúsculas, acentos ni espacios', () => {
    expect(labels(filterNav(groups, '  ING '))).toEqual(['Informes', 'Financieros', 'Ingresos mensuales'])
    expect(labels(filterNav(groups, 'analisis'))).toEqual([])
    expect(filterNav(groups, 'zzz')).toEqual([])
    expect(labels(filterNav(groups, 'oculto'))).toEqual([])
  })

  it('conserva la rama entera de un item que coincide', () => {
    expect(labels(filterNav(groups, 'informes'))).toEqual(['Informes', 'Financieros', 'Ingresos mensuales', 'Operativos'])
  })

  it('una consulta vacía o de espacios devuelve los mismos grupos', () => {
    expect(filterNav(groups, '')).toBe(groups)
    expect(filterNav(groups, '   ')).toBe(groups)
    expect(filterNav([], 'a')).toEqual([])
  })

  it('localiza descendientes y ancestros', () => {
    expect(containsId(informes, 'ing')).toBe(true)
    expect(containsId(informes, 'home')).toBe(false)
    expect(ancestorsOf(groups, 'ing')).toEqual(['informes', 'fin'])
    expect(ancestorsOf(groups, 'home')).toEqual([])
    expect(ancestorsOf(groups, 'nada')).toEqual([])
    expect(ancestorsOf(groups, undefined)).toEqual([])
  })

  it('nada aplana, busca ni abre por dentro de un item deshabilitado', () => {
    const off: NavGroup[] = [
      { label: 'G', items: [{ id: 'a', label: 'A', disabled: true, children: [{ id: 'b', label: 'B', children: [{ id: 'c', label: 'C' }] }] }] },
    ]
    expect(labels(off)).toEqual(['A'])
    expect(filterNav(off, 'c')).toEqual([])
    expect(labels(filterNav(off, 'a'))).toEqual(['A'])
    expect(ancestorsOf(off, 'a')).toEqual([])
    expect(ancestorsOf(off, 'c')).toEqual([])
  })
})
