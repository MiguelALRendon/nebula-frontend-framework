import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { NebulaListItem, NebulaIcon } from '../src'

describe('NebulaListItem', () => {
  it('sin ser clicable no pinta controles propios ni emite', async () => {
    const wrapper = mount(NebulaListItem, { props: { title: 'Pedido' } })
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.find('.li-main').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
    expect(wrapper.find('.li-subtitle, .li-meta, .li-avatar, .li-actions, .li-status').exists()).toBe(false)
    expect(wrapper.findComponent(NebulaIcon).exists()).toBe(false)
  })

  it('deshabilitado y clicable no emite', async () => {
    const wrapper = mount(NebulaListItem, { props: { title: 'Pedido', clickable: true, disabled: true } })
    expect(wrapper.classes()).toContain('disabled')
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it.each([
    [{ meta: 0 }, true],
    [{ meta: '12' }, false],
    [{ meta: '12', metaNumeric: true }, true],
    [{ meta: 12, metaNumeric: false }, false],
  ])('alinea como cifra la meta %o: %s', (props, numeric) => {
    const meta = mount(NebulaListItem, { props: { title: 'Pedido', ...props } }).find('.li-meta')
    expect(meta.text()).toBe(String(props.meta))
    expect(meta.classes().includes('n-num')).toBe(numeric)
  })

  it('marca la seleccion con un icono del registro', () => {
    const wrapper = mount(NebulaListItem, { props: { title: 'Pedido', selected: true } })
    expect(wrapper.classes()).toContain('selected')
    expect(wrapper.findComponent(NebulaIcon).props('name')).toBe('check')
  })

  it('pinta todas las regiones y la accion va fuera del boton del titulo', async () => {
    const wrapper = mount(NebulaListItem, {
      props: { title: 'Pedido', subtitle: 'Norte', meta: 3, clickable: true },
      slots: { avatar: '<i class="a">A</i>', status: '<i class="s">S</i>', actions: '<button class="x">Editar</button>' },
    })
    expect(wrapper.find('.li-avatar .a').exists()).toBe(true)
    expect(wrapper.find('.li-status .s').exists()).toBe(true)
    expect(wrapper.find('.li-actions .x').exists()).toBe(true)
    expect(wrapper.find('button.li-main button').exists()).toBe(false)
    expect(wrapper.find('.li-title').text()).toBe('Pedido')
    expect(wrapper.find('.li-subtitle').text()).toBe('Norte')
    await wrapper.find('button.li-main').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
