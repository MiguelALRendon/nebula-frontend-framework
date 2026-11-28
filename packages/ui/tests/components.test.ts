import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import NButton from '../src/components/NButton.vue'
import NAvatar from '../src/components/NAvatar.vue'
import NField from '../src/components/NField.vue'

describe('NButton', () => {
  it('con solo icono es circular y usa la etiqueta accesible', () => {
    const w = mount(NButton, { props: { icon: 'plus', label: 'Agregar' } })
    expect(w.classes()).toContain('round')
    expect(w.attributes('aria-label')).toBe('Agregar')
  })

  it('con texto no es circular y no declara aria-label propio', () => {
    const w = mount(NButton, { props: { icon: 'plus' }, slots: { default: 'Guardar' } })
    expect(w.classes()).not.toContain('round')
    expect(w.attributes('aria-label')).toBeUndefined()
  })

  it('cargando queda deshabilitado y ocupado', () => {
    const w = mount(NButton, { props: { loading: true }, slots: { default: 'Enviar' } })
    expect(w.attributes('disabled')).toBeDefined()
    expect(w.attributes('aria-busy')).toBe('true')
  })
})

describe('NAvatar', () => {
  it('muestra las dos primeras iniciales en mayúscula', () => {
    const w = mount(NAvatar, { props: { name: 'valeria montoya ruiz' } })
    expect(w.text()).toBe('VM')
    expect(w.attributes('aria-label')).toBe('valeria montoya ruiz')
  })
})

describe('NField', () => {
  it('muestra el error junto al control y lo marca inválido', () => {
    const w = mount(NField, { props: { label: 'Nombre', modelValue: '', error: 'Obligatorio' } })
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('[role=alert]').text()).toContain('Obligatorio')
  })

  it('emite el valor al escribir', async () => {
    const w = mount(NField, { props: { modelValue: '' } })
    await w.find('input').setValue('hola')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hola'])
  })
})
