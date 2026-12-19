import { describe, expect, it } from 'vitest'
import { branchIds, buildOrgModel, MAX_ORG_DEPTH, MAX_ORG_NODES, parentMap, visibleItems } from '../src/utils/orgModel'

const node = (id: string, parentId: string | null, name = id) => ({ id, parentId, name })
const tree = [node('ceo', null), node('cto', 'ceo'), node('cfo', 'ceo'), node('dev', 'cto'), node('ops', 'cto')]

describe('buildOrgModel', () => {
  it('arma una jerarquía de tres niveles con posición y total de hermanos', () => {
    const model = buildOrgModel(tree)
    expect(model.errors).toEqual([])
    expect(model.count).toBe(5)
    expect(model.roots).toHaveLength(1)
    const [cto, cfo] = model.roots[0].children
    expect([cto.id, cto.depth, cto.position, cto.siblings]).toEqual(['cto', 1, 0, 2])
    expect([cfo.id, cfo.position]).toEqual(['cfo', 1])
    expect(cto.children.map((child) => [child.id, child.depth])).toEqual([
      ['dev', 2],
      ['ops', 2],
    ])
  })

  it('un huérfano pasa a raíz y avisa', () => {
    const model = buildOrgModel([...tree, node('sol', 'nadie')])
    expect(model.roots.map((root) => root.id)).toEqual(['ceo', 'sol'])
    expect(model.errors).toEqual(['orphan-node'])
  })

  it('varias raíces forman un bosque', () => {
    const model = buildOrgModel([node('a', null), node('b', null), node('c', 'b')])
    expect(model.roots.map((root) => root.id)).toEqual(['a', 'b'])
    expect(model.roots[1].children[0].id).toBe('c')
    expect(model.errors).toEqual([])
  })

  it('un ciclo se omite con sus descendientes y avisa', () => {
    const model = buildOrgModel([node('ok', null), node('a', 'c'), node('b', 'a'), node('c', 'b'), node('hijo', 'a'), node('yo', 'yo')])
    expect(model.roots.map((root) => root.id)).toEqual(['ok'])
    expect(model.count).toBe(1)
    expect(model.errors).toEqual(['cycle'])
  })

  it('descarta nodos sin id, repetidos o que no son objetos', () => {
    const model = buildOrgModel([node('a', null), node('a', null, 'otro'), { id: '', parentId: null, name: 'x' }, null, 'x', node('b', null)])
    expect(model.roots.map((root) => root.id)).toEqual(['a', 'b'])
    expect(model.roots[0].name).toBe('a')
    expect(model.errors).toEqual(['invalid-node'])
  })

  it('tolera cargo, tono y nombre ausentes o de tipo erróneo', () => {
    const model = buildOrgModel([
      { id: 'a', parentId: '', name: 3, title: 4, hue: Number.NaN },
      { id: 'b', parentId: null, name: 'B', title: 'Cargo', hue: 30 },
    ])
    expect(model.roots[0]).toMatchObject({ id: 'a', name: '', title: '', hue: undefined })
    expect(model.roots[1]).toMatchObject({ title: 'Cargo', hue: 30 })
  })

  it('entradas que no son arreglos dan un modelo vacío', () => {
    expect(buildOrgModel(undefined)).toEqual({ roots: [], count: 0, errors: [] })
  })

  it('recorta a 5 000 nodos y avisa', () => {
    const many = Array.from({ length: MAX_ORG_NODES + 2 }, (_, index) => node(`n${index}`, null))
    const model = buildOrgModel(many)
    expect(model.count).toBe(MAX_ORG_NODES)
    expect(model.errors).toEqual(['too-many-nodes'])
  })

  it('una cadena más profunda que el tope se corta y avisa sin recursión', () => {
    const chain = Array.from({ length: MAX_ORG_DEPTH + 10 }, (_, index) => node(`n${index}`, index === 0 ? null : `n${index - 1}`))
    const model = buildOrgModel(chain)
    expect(model.count).toBe(MAX_ORG_DEPTH)
    expect(model.errors).toEqual(['too-deep'])
  })

  it('un ciclo y una cadena profunda a la vez avisan ambos', () => {
    const chain = Array.from({ length: MAX_ORG_DEPTH + 1 }, (_, index) => node(`n${index}`, index === 0 ? null : `n${index - 1}`))
    expect(buildOrgModel([...chain, node('x', 'y'), node('y', 'x')]).errors.sort()).toEqual(['cycle', 'too-deep'])
  })
})

describe('recorridos', () => {
  const { roots } = buildOrgModel(tree)

  it('visibleItems respeta lo expandido y el orden', () => {
    expect(visibleItems(roots, new Set(['ceo', 'cto'])).map((item) => item.id)).toEqual(['ceo', 'cto', 'dev', 'ops', 'cfo'])
    expect(visibleItems(roots, new Set(['ceo'])).map((item) => item.id)).toEqual(['ceo', 'cto', 'cfo'])
    expect(visibleItems(roots, new Set()).map((item) => item.id)).toEqual(['ceo'])
  })

  it('parentMap indica el padre por clave', () => {
    const parents = parentMap(roots)
    const dev = visibleItems(roots, new Set(['ceo', 'cto'])).find((item) => item.id === 'dev')!
    expect(parents.get(dev.key)?.id).toBe('cto')
    expect(parents.get(roots[0].key)).toBeUndefined()
  })

  it('branchIds lista solo los nodos con hijos', () => {
    expect(branchIds(roots).sort()).toEqual(['ceo', 'cto'])
  })
})
