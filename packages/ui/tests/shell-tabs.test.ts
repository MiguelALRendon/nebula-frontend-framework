import { describe, expect, it } from 'vitest'
import {
  activate,
  childrenOf,
  closeOthers,
  closeRight,
  closeTab,
  duplicatedIds,
  openTab,
  orderTabs,
  parentOf,
  toggleGroup,
  visibleTabs,
  type ShellTab,
} from '../src/utils/shell/tabs'

const tab = (id: string, extra: Partial<ShellTab> = {}): ShellTab => ({ id, title: id, ...extra })
const base = [tab('home', { closable: false }), tab('list'), tab('d1', { parent: 'list' }), tab('d2', { parent: 'list' }), tab('other')]
const ids = (tabs: ShellTab[]) => tabs.map((item) => item.id)

describe('jerarquía de pestañas', () => {
  it('trata como raíz a la hija sin madre, a la nieta y a los ciclos', () => {
    const tabs = [tab('a', { parent: 'x' }), tab('b'), tab('c', { parent: 'b' }), tab('d', { parent: 'c' }), tab('e', { parent: 'e' })]
    expect(tabs.map((item) => parentOf(tabs, item))).toEqual([undefined, undefined, 'b', undefined, undefined])
    expect(ids(orderTabs(tabs))).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('ordena las hijas tras su madre e ignora los ids repetidos', () => {
    const tabs = [tab('c', { parent: 'm' }), tab('z'), tab('m'), tab('z')]
    expect(ids(orderTabs(tabs))).toEqual(['z', 'm', 'c'])
  })

  it('oculta las hijas de un grupo colapsado', () => {
    expect(ids(visibleTabs(base, { list: true }))).toEqual(['home', 'list', 'other'])
    expect(ids(childrenOf(base, 'list'))).toEqual(['d1', 'd2'])
  })

  it('activar una hija expande su grupo y lo demás no cambia', () => {
    const collapsed = { list: true }
    expect(activate(collapsed, base, 'd2')).toEqual({ list: false })
    expect(activate(collapsed, base, 'other')).toBe(collapsed)
    expect(activate(collapsed, base, 'nada')).toBe(collapsed)
  })
})

describe('openTab', () => {
  it('no duplica por id', () => {
    expect(openTab(base, tab('list'))).toBe(base)
  })

  it('pone la hija tras la última hermana, o tras la madre', () => {
    expect(ids(openTab(base, tab('d3', { parent: 'list' })))).toEqual(['home', 'list', 'd1', 'd2', 'd3', 'other'])
    expect(ids(openTab(base, tab('o1', { parent: 'other' })))).toEqual(['home', 'list', 'd1', 'd2', 'other', 'o1'])
    expect(ids(openTab(base, tab('h1', { parent: 'home' })))).toEqual(['home', 'h1', 'list', 'd1', 'd2', 'other'])
  })

  it('añade al final la raíz y la hija sin madre', () => {
    expect(ids(openTab(base, tab('n'))).at(-1)).toBe('n')
    expect(ids(openTab(base, tab('n', { parent: 'fantasma' }))).at(-1)).toBe('n')
  })
})

describe('closeTab', () => {
  it('cerrar una madre arrastra a las hijas y activa la anterior', () => {
    const next = closeTab(base, 'd2', 'list')
    expect(ids(next.tabs)).toEqual(['home', 'other'])
    expect(next.active).toBe('home')
  })

  it('cerrar la hija activa vuelve a la madre', () => {
    expect(closeTab(base, 'd1', 'd1').active).toBe('list')
  })

  it('cerrar una inactiva no cambia la activa', () => {
    expect(closeTab(base, 'other', 'd1').active).toBe('other')
  })

  it('no cierra las que declaran closable false ni las inexistentes', () => {
    expect(closeTab(base, 'home', 'home').tabs).toBe(base)
    expect(closeTab(base, 'home', 'nada').tabs).toBe(base)
  })

  it('sin madre ni anterior activa la siguiente y sin ninguna no queda activa', () => {
    expect(closeTab([tab('a'), tab('b')], 'a', 'a').active).toBe('b')
    expect(closeTab([tab('m'), tab('h', { parent: 'm' }), tab('z')], 'm', 'm').active).toBe('z')
    expect(closeTab([tab('a')], 'a', 'a')).toEqual({ tabs: [], active: '' })
  })
})

describe('ids repetidos', () => {
  it('cerrar una deja la otra', () => {
    const tabs = [tab('a'), tab('x', { title: 'Primera' }), tab('x', { title: 'Segunda' })]
    expect(closeTab(tabs, 'a', 'x').tabs.map((item) => item.title)).toEqual(['a', 'Segunda'])
  })

  it('enumera cada id repetido una vez', () => {
    expect(duplicatedIds([tab('a'), tab('b'), tab('a'), tab('a')])).toEqual(['a'])
    expect(duplicatedIds(base)).toEqual([])
  })
})

describe('closeOthers y closeRight', () => {
  it('conserva la elegida, sus hijas, su madre y las no cerrables', () => {
    expect(ids(closeOthers(base, 'list').tabs)).toEqual(['home', 'list', 'd1', 'd2'])
    expect(closeOthers(base, 'd1')).toEqual({ tabs: [base[0], base[1], base[2]], active: 'd1' })
    expect(closeOthers(base, 'nada').tabs).toBe(base)
  })

  it('cierra lo que está a la derecha en el orden visual', () => {
    const tabs = [tab('d', { parent: 'm' }), tab('m'), tab('fija', { closable: false }), tab('z')]
    expect(ids(closeRight(tabs, 'z', 'm').tabs)).toEqual(['m', 'fija'])
    expect(closeRight(tabs, 'z', 'm').active).toBe('m')
    expect(closeRight(tabs, 'm', 'd').active).toBe('m')
    expect(closeRight(tabs, 'm', 'nada').tabs).toBe(tabs)
  })
})

describe('toggleGroup', () => {
  it('colapsar con una hija activa activa la madre', () => {
    expect(toggleGroup({}, base, 'd1', 'list')).toEqual({ collapsed: { list: true }, active: 'list' })
  })

  it('expandir o colapsar sin hija activa no cambia la activa', () => {
    expect(toggleGroup({ list: true }, base, 'other', 'list')).toEqual({ collapsed: { list: false }, active: 'other' })
    expect(toggleGroup({}, base, 'other', 'list').active).toBe('other')
  })
})
