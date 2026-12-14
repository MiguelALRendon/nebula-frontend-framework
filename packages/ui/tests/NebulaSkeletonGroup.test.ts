import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaSkeletonGroup from '../src/components/NebulaSkeletonGroup.vue'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const group = (props: Record<string, unknown> = {}) => mount(NebulaSkeletonGroup, { props })

describe('NebulaSkeletonGroup', () => {
  it('un diseño desconocido cae a lista', () => {
    const view = group({ kind: 'grafica' })
    expect(view.classes()).toContain('k-list')
    expect(view.findAll('.item')).toHaveLength(3)
  })

  it.each([0, -3, Number.NaN, Number.POSITIVE_INFINITY])('con rows=%s deja una sola fila', (rows) => {
    expect(group({ rows }).findAll('.item')).toHaveLength(1)
  })

  it('un número no entero de filas se trunca', () => {
    expect(group({ rows: 2.9 }).findAll('.item')).toHaveLength(2)
  })

  it.each([
    ['list', '.item', 3, 9],
    ['card', '.media', 1, 4],
    ['table', '.row.body', 3, 16],
    ['form', '.field', 3, 6],
  ])('%s pinta su estructura', (kind, selector, count, blocks) => {
    const view = group({ kind })
    expect(view.findAll(selector)).toHaveLength(count)
    expect(view.findAll('.sk')).toHaveLength(blocks)
    expect(view.findAll('.sk').every((block) => block.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('anuncia la carga, admite texto propio y se traduce', () => {
    const view = group()
    expect([view.attributes('role'), view.attributes('aria-busy'), view.text()]).toEqual(['status', 'true', 'Cargando'])
    expect(group({ label: 'Cargando pedidos' }).text()).toBe('Cargando pedidos')
    setLocale('en')
    expect(group().text()).toBe('Loading')
  })
})
