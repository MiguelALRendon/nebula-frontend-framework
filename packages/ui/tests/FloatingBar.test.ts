import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import FloatingBar from '../src/components/FloatingBar.vue'

enableAutoUnmount(afterEach)

describe('FloatingBar', () => {
  it('muestra la barra de acciones con su contenido solo cuando se pide', async () => {
    const wrapper = mount(FloatingBar, { props: { show: false }, slots: { default: '<button>Eliminar</button>' }, global: { stubs: { teleport: true } } })
    expect(wrapper.find('[role=toolbar]').exists()).toBe(false)
    await wrapper.setProps({ show: true })
    const bar = wrapper.find('[role=toolbar]')
    expect(bar.attributes('aria-label')).toBe('Acciones sobre la selección')
    expect(bar.text()).toBe('Eliminar')
  })
})
