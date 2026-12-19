import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaTag from '../src/components/NebulaTag.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'

enableAutoUnmount(afterEach)

const read = (props: Record<string, unknown>, slot?: string) => {
  const view = mount(NebulaTag, { props, slots: slot ? { default: slot } : {} })
  return { tone: view.classes().find((name) => name.startsWith('t-')), icon: view.findComponent(NebulaIcon).props('name'), text: view.find('.text').text() }
}

describe('NebulaTag', () => {
  it('un sub-estado desconocido conserva el tono explícito con la clave como texto', () => {
    expect(read({ substate: 'inventado', tone: 'error', icon: 'star' })).toEqual({ tone: 't-error', icon: 'error', text: 'inventado' })
  })

  it.each(['success', 'info', 'warning', 'error'])('el tono %s lleva icono, texto y clase', (tone) => {
    expect(read({ tone }, 'Categoría')).toEqual({ tone: `t-${tone}`, icon: tone, text: 'Categoría' })
  })

  it.each([
    ['cancelado', 't-error', 'error', 'Cancelado'],
    ['borrador', 't-info', 'file-pen-line', 'Borrador'],
  ])('el sub-estado %s manda sobre tone e icon', (substate, tone, icon, text) => {
    expect(read({ substate, tone: 'success', icon: 'star' })).toEqual({ tone, icon, text })
  })

  it('sin slot ni sub-estado muestra el texto del tono', () => {
    expect(read({ tone: 'warning' }).text).toBe('Advertencia')
    expect(read({}).text).toBe('Información')
  })

  it('sin sub-estado respeta el icono propio y el slot gana al catálogo', () => {
    expect(read({ icon: 'star' }, 'Destacado').icon).toBe('star')
    expect(read({ substate: 'cancelado' }, 'Anulado por ventas').text).toBe('Anulado por ventas')
  })
})
