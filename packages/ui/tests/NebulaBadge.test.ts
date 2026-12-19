import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaBadge from '../src/components/NebulaBadge.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { resolveStatus } from '../src/utils/status'
import { setLocale } from '../src/utils/i18n'
import { declaredIn, sfcSource } from './support/sfc-style'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

describe('NebulaBadge tonos', () => {
  it('neutral ya no existe: ni en el tipo ni en los estilos', () => {
    const source = sfcSource('components/NebulaBadge.vue')
    expect(source).not.toContain('neutral')
    expect(source).not.toContain('t-neutral')
  })

  it.each(['neutral', 'primary', '', 'Error', undefined, null, 3])('un tono desconocido %j se muestra como información', (tone) => {
    const w = mount(NebulaBadge, { props: { tone: tone as never }, slots: { default: 'Estado' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['t-info']))
    expect(w.findComponent(NebulaIcon).props('name')).toBe('info')
  })

  it.each([
    ['success', 'success'],
    ['info', 'info'],
    ['warning', 'warning'],
    ['error', 'error'],
  ])('tono %s usa el icono %s, texto y clase', (tone, icon) => {
    const w = mount(NebulaBadge, { props: { tone: tone as 'info' }, slots: { default: 'Estado' } })
    expect(w.classes()).toEqual(expect.arrayContaining([`t-${tone}`, 's-md']))
    expect(w.findComponent(NebulaIcon).props()).toMatchObject({ name: icon, size: 15, stroke: 2.5, filled: true })
    expect(w.text()).toBe('Estado')
  })

  it('sin tono ni tamaño es información y mediano; pequeño reduce el icono; el icono propio prevalece', () => {
    expect(mount(NebulaBadge).classes()).toEqual(expect.arrayContaining(['t-info', 's-md']))
    const small = mount(NebulaBadge, { props: { size: 'sm', icon: 'star' } })
    expect(small.findComponent(NebulaIcon).props()).toMatchObject({ name: 'star', size: 13 })
  })
})

describe('NebulaBadge sub-estado', () => {
  it.each(['aprobado', 'por-vencer', 'rechazado', 'borrador'])('el estado %s fija tono, icono y texto por defecto', (status) => {
    const found = resolveStatus(status)
    const w = mount(NebulaBadge, { props: { status } })
    expect(w.classes()).toContain(`t-${found.tone}`)
    expect(w.findComponent(NebulaIcon).props('name')).toBe(found.icon)
    expect(w.text()).not.toBe('')
  })

  it('el texto del estado sale del diccionario y cambia con el idioma', () => {
    const w = mount(NebulaBadge, { props: { status: 'aprobado' } })
    expect(w.text()).toBe('Aprobado')
    setLocale('en')
    return w.vm.$nextTick().then(() => expect(w.text()).toBe('Approved'))
  })

  it('el estado manda sobre el tono y sobre el icono propios; el slot sustituye solo el texto', () => {
    const w = mount(NebulaBadge, { props: { status: 'rechazado', tone: 'success', icon: 'star' }, slots: { default: 'Mi texto' } })
    expect(w.classes()).toContain('t-error')
    expect(w.findComponent(NebulaIcon).props('name')).toBe(resolveStatus('rechazado').icon)
    expect(w.text()).toBe('Mi texto')
  })

  it('un estado desconocido conserva el tono explícito con su propio texto', () => {
    const w = mount(NebulaBadge, { props: { status: 'raro', tone: 'error' } })
    expect(w.classes()).toContain('t-error')
    expect(w.text()).toBe('raro')
  })

  it('un estado vacío conserva el tono y muestra el nombre del tono', () => {
    const w = mount(NebulaBadge, { props: { status: '', tone: 'warning' } })
    expect(w.classes()).toContain('t-warning')
    expect(w.text()).toBe('Advertencia')
  })

  it('siempre lleva icono y texto además del color', () => {
    const w = mount(NebulaBadge, { props: { tone: 'warning' } })
    expect(w.findComponent(NebulaIcon).exists()).toBe(true)
    expect(w.text()).toBe('Advertencia')
  })
})

describe('NebulaBadge densidad y cifras', () => {
  it('las alturas salen de los tokens de densidad', () => {
    expect(declaredIn('components/NebulaBadge.vue', '.badge', 'height')).toBe('var(--h-badge)')
    expect(declaredIn('components/NebulaBadge.vue', '.s-sm', 'height')).toBe('var(--h-badge-sm)')
  })

  it('los números del slot son tabulares', () => {
    const warn = vi.spyOn(console, 'warn')
    expect(mount(NebulaBadge, { slots: { default: '12' } }).classes()).toContain('n-num')
    expect(warn).not.toHaveBeenCalled()
  })
})
