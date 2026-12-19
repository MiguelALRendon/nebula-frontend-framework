import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaBanner from '../src/components/NebulaBanner.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { setLocale } from '../src/utils/i18n'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const banner = (wrapper: ReturnType<typeof mount>) => wrapper.find('.banner')

describe('NebulaBanner', () => {
  it('sin v-model se oculta al cerrar y emite una sola vez', async () => {
    const wrapper = mount(NebulaBanner, { slots: { default: 'Mantenimiento' } })
    await wrapper.find('button').trigger('click')
    expect(banner(wrapper).exists()).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('descartado no reaparece con el mismo modelValue y vuelve cuando cambia', async () => {
    const wrapper = mount(NebulaBanner, { props: { modelValue: true } })
    await wrapper.find('button').trigger('click')
    await wrapper.setProps({ modelValue: true })
    expect(banner(wrapper).exists()).toBe(false)
    await wrapper.setProps({ modelValue: false })
    await wrapper.setProps({ modelValue: true })
    expect(banner(wrapper).exists()).toBe(true)
  })

  it('arranca oculto con modelValue false y se muestra al retirar la prop', async () => {
    const wrapper = mount(NebulaBanner, { props: { modelValue: false } })
    expect(banner(wrapper).exists()).toBe(false)
    await wrapper.setProps({ modelValue: undefined })
    expect(banner(wrapper).exists()).toBe(true)
  })

  it('con dismissible false no hay botón', () => {
    expect(
      mount(NebulaBanner, { props: { dismissible: false } })
        .find('button')
        .exists(),
    ).toBe(false)
  })

  it('muestra tono, icono, texto, acción y etiqueta traducida', () => {
    setLocale('en')
    const wrapper = mount(NebulaBanner, { props: { tone: 'warning' }, slots: { default: 'Plan expira', action: '<a href="#plan">Renovar</a>' } })
    expect(banner(wrapper).classes()).toContain('t-warning')
    expect(banner(wrapper).attributes('role')).toBe('alert')
    expect(wrapper.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(wrapper.find('.body').text()).toBe('Plan expira')
    expect(wrapper.find('.action a').text()).toBe('Renovar')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Dismiss banner')
  })

  it('sin slot de acción no dibuja el contenedor', () => {
    expect(mount(NebulaBanner).find('.action').exists()).toBe(false)
  })
})

describe('NebulaBanner y las capas', () => {
  it('su apilado local sale del token, sin números propios', () => {
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaBanner.vue'), 'utf8')).toContain('z-index: var(--z-sticky);')
  })
})
