import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaAlert from '../src/components/NebulaAlert.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

describe('NebulaAlert', () => {
  it('sin texto ni slots muestra solo el icono informativo', () => {
    const wrapper = mount(NebulaAlert)
    expect(wrapper.findComponent(NebulaIcon).props('name')).toBe('info')
    expect([wrapper.find('.title').exists(), wrapper.find('.text').exists(), wrapper.find('.action').exists(), wrapper.find('button').exists()]).toEqual([
      false,
      false,
      false,
      false,
    ])
  })

  it.each([
    ['success', 'success', 'status'],
    ['info', 'info', 'status'],
    ['warning', 'warning', 'alert'],
    ['error', 'error', 'alert'],
    ['neutral', 'info', 'status'],
  ])('el tono %s usa la clase %s y el rol %s', (tone, resolved, role) => {
    const wrapper = mount(NebulaAlert, { props: { tone: tone as never } })
    expect(wrapper.classes()).toContain(`t-${resolved}`)
    expect(wrapper.attributes('role')).toBe(role)
    expect(wrapper.findComponent(NebulaIcon).props('name')).toBe(resolved)
  })

  it('muestra título, texto y acción', () => {
    const wrapper = mount(NebulaAlert, {
      props: { tone: 'error', title: 'No se guardó' },
      slots: { default: 'Revisa los campos', action: '<button id="retry">Reintentar</button>' },
    })
    expect([wrapper.find('.title').text(), wrapper.find('.text').text(), wrapper.find('.action #retry').text()]).toEqual([
      'No se guardó',
      'Revisa los campos',
      'Reintentar',
    ])
  })

  it('descartar emite dismiss cada vez y no oculta el aviso por su cuenta', async () => {
    const wrapper = mount(NebulaAlert, { props: { dismissible: true } })
    const close = wrapper.find('button')
    expect(close.attributes('aria-label')).toBe('Cerrar aviso')
    await close.trigger('click')
    await close.trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(2)
    expect(wrapper.find('.alert').exists()).toBe(true)
  })

  it('traduce la etiqueta de cierre al inglés', () => {
    setLocale('en')
    expect(
      mount(NebulaAlert, { props: { dismissible: true } })
        .find('button')
        .attributes('aria-label'),
    ).toBe('Dismiss alert')
  })
})
