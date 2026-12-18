import { defineComponent } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaDivider from '../src/components/NebulaDivider.vue'
import { NebulaDivider as Exported } from '../src/index'

enableAutoUnmount(afterEach)

describe('NebulaDivider', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaDivider)
  })

  it('por defecto es un separador horizontal sin texto ni nombre', () => {
    const view = mount(NebulaDivider)
    const root = view.get('[role="separator"]')
    expect(root.attributes('aria-orientation')).toBe('horizontal')
    expect(root.classes()).toContain('horizontal')
    expect(root.attributes('aria-labelledby')).toBeUndefined()
    expect(root.text()).toBe('')
    expect(view.findAll('.line')).toHaveLength(1)
  })

  it('vertical declara su orientación', () => {
    const view = mount(NebulaDivider, { props: { orientation: 'vertical' } })
    expect(view.get('[role="separator"]').attributes('aria-orientation')).toBe('vertical')
    expect(view.get('[role="separator"]').classes()).toContain('vertical')
  })

  it('una orientación desconocida cae en horizontal', () => {
    const view = mount(NebulaDivider, { props: { orientation: 'diagonal' as never } })
    expect(view.get('[role="separator"]').attributes('aria-orientation')).toBe('horizontal')
  })

  it('con etiqueta pinta una línea a cada lado y nombra el separador con ella', () => {
    const view = mount(NebulaDivider, { props: { label: 'O continúa con' } })
    const root = view.get('[role="separator"]')
    const label = view.get('.label')
    expect(label.text()).toBe('O continúa con')
    expect(root.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(view.findAll('.line')).toHaveLength(2)
  })

  it('el slot sustituye a la propiedad y también nombra el separador', () => {
    const view = mount(NebulaDivider, { props: { label: 'x' }, slots: { default: '<b>Rico</b>' } })
    expect(view.get('.label').html()).toContain('<b>Rico</b>')
    expect(view.get('[role="separator"]').attributes('aria-labelledby')).toBe(view.get('.label').attributes('id'))
  })

  it.each(['', '   '])('una etiqueta vacía %j no cuenta como etiqueta', (label) => {
    const view = mount(NebulaDivider, { props: { label } })
    expect(view.find('.label').exists()).toBe(false)
    expect(view.get('[role="separator"]').attributes('aria-labelledby')).toBeUndefined()
  })

  it('dos separadores con etiqueta en la misma página no comparten id', () => {
    const Pair = defineComponent({
      components: { NebulaDivider },
      template: '<div><NebulaDivider label="a" /><NebulaDivider label="b" /></div>',
    })
    const ids = mount(Pair)
      .findAll('.label')
      .map((label) => label.attributes('id'))
    expect(new Set(ids).size).toBe(2)
  })
})
