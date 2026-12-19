import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaApprovalTrail from '../src/components/NebulaApprovalTrail.vue'
import NebulaTag from '../src/components/NebulaTag.vue'
import NebulaAvatar from '../src/components/NebulaAvatar.vue'
import { NebulaApprovalTrail as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
})

const AT = '2026-12-04T15:30:00'
const entries = [
  { id: 1, approver: 'Ana Pérez', at: AT, decision: 'aprobado', note: 'Todo en orden' },
  { id: 2, approver: 'Luis Gómez', at: AT, decision: 'rechazado' },
  { id: 3, approver: 'Marta Ríos', at: AT, decision: 'otra', tone: 'warning' as const, decisionLabel: 'Pendiente de firma', icon: 'clock' },
]
const trail = (props: Record<string, unknown> = {}) => mount(NebulaApprovalTrail, { props: { entries, ...props } })

describe('NebulaApprovalTrail', () => {
  it('sin entradas o con algo que no es lista muestra el texto vacío', () => {
    for (const value of [[], null, 'x']) {
      const view = trail({ entries: value })
      expect(view.find('ol').exists()).toBe(false)
      expect(view.find('.empty').text()).toBe('Sin aprobaciones')
    }
  })

  it('tres entradas son tres filas con responsable, fecha y decisión', () => {
    const view = trail()
    const rows = view.findAll('li')
    expect(rows).toHaveLength(3)
    expect(rows.map((row) => row.find('.name').text())).toEqual(['Ana Pérez', 'Luis Gómez', 'Marta Ríos'])
    expect(rows.map((row) => row.find('time').attributes('datetime'))).toEqual(Array(3).fill(new Date(AT).toISOString()))
    expect(view.findAllComponents(NebulaAvatar).map((avatar) => avatar.props('name'))).toEqual(['Ana Pérez', 'Luis Gómez', 'Marta Ríos'])
    expect(view.find('ol').attributes('aria-label')).toBe('Historial de aprobaciones')
  })

  it('sin nota no deja hueco', () => {
    const view = trail()
    expect(view.findAll('.note')).toHaveLength(1)
    expect(view.find('.note').text()).toContain('Todo en orden')
  })

  it('un responsable vacío o ausente muestra «Sin responsable» y sin avatar', () => {
    for (const approver of ['', '   ', undefined]) {
      const view = trail({ entries: [{ id: 1, approver, at: AT, decision: 'aprobado' }] })
      expect(view.find('.name').text()).toBe('Sin responsable')
      expect(view.findComponent(NebulaAvatar).exists()).toBe(false)
    }
  })

  it('las decisiones llevan icono y texto: catálogo, desconocida y propia', () => {
    const tags = trail().findAllComponents(NebulaTag)
    expect(tags.map((tag) => tag.text())).toEqual(['Aprobado', 'Rechazado', 'Pendiente de firma'])
    expect(tags.map((tag) => tag.props('tone'))).toEqual(['success', 'error', 'warning'])
    expect(tags.map((tag) => tag.props('icon'))).toEqual(['success', 'ban', 'clock'])
    const unknown = trail({ entries: [{ id: 1, approver: 'A', at: AT, decision: 'inventada' }] }).findComponent(NebulaTag)
    expect([unknown.text(), unknown.props('tone'), unknown.props('icon')]).toEqual(['inventada', 'info', 'info'])
  })

  it('un icono desconocido cae al del tono y una decisión vacía no pinta chip', () => {
    const view = trail({
      entries: [
        { id: 1, approver: 'A', at: AT, decision: 'x', tone: 'error', icon: 'no-existe' },
        { id: 2, approver: 'B', at: AT, decision: '' },
      ],
    })
    const tags = view.findAllComponents(NebulaTag)
    expect(tags).toHaveLength(1)
    expect(tags[0].props('icon')).toBe('error')
  })

  it('la fecha inválida no pinta time y la numérica cambia con la región', () => {
    expect(
      trail({ entries: [{ id: 1, approver: 'A', at: 'ayer', decision: 'aprobado' }] })
        .find('time')
        .exists(),
    ).toBe(false)
    const mx = trail().find('time').text()
    setRegion('us')
    expect(trail().find('time').text()).not.toBe(mx)
    expect(trail({ region: 'mx' }).find('time').text()).toBe(mx)
  })

  it('los encabezados salen del diccionario en español e inglés', () => {
    expect(
      trail()
        .findAll('.sr-only')
        .slice(0, 3)
        .map((node) => node.text()),
    ).toEqual(['Responsable:', 'Fecha:', 'Decisión:'])
    setLocale('en')
    expect(
      trail()
        .findAll('.sr-only')
        .slice(0, 3)
        .map((node) => node.text()),
    ).toEqual(['Approver:', 'Date:', 'Decision:'])
  })

  it('descarta elementos que no son objetos y no incluye estados de negocio en el código', () => {
    expect(trail({ entries: [null, entries[0]] }).findAll('li')).toHaveLength(1)
    const source = readFileSync(resolve(__dirname, '../src/components/NebulaApprovalTrail.vue'), 'utf8')
    expect(source).not.toMatch(/borrador|aprobado|pagado|draft|approved|paid/i)
  })

  it('se exporta desde la librería', () => {
    expect(Exported).toBe(NebulaApprovalTrail)
  })
})
