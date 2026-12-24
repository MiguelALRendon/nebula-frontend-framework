import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaField from '../src/components/NebulaField.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaField', () => {
  it('etiqueta el campo, marca obligatorio y emite al escribir', async () => {
    const w = mount(NebulaField, { props: { label: 'Nombre', required: true, modelValue: '' } })
    const input = w.find('input')
    expect(w.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(w.find('.req').exists()).toBe(true)
    expect(w.find('.sr-only').text()).toBe('(obligatorio)')
    expect(input.attributes('aria-describedby')).toBe(w.find('.n-field-note').attributes('id'))
    await input.setValue('Ana')
    expect(w.emitted('update:modelValue')).toEqual([['Ana']])
  })

  it('se hunde con foco o con contenido y avisa foco y salida', async () => {
    const w = mount(NebulaField, { props: { modelValue: '' } })
    expect(w.classes()).not.toContain('sunk')
    await w.find('input').trigger('focus')
    expect(w.classes()).toEqual(expect.arrayContaining(['sunk', 'focus']))
    await w.find('input').trigger('blur')
    expect(w.classes()).not.toContain('sunk')
    expect(w.emitted('focus')).toHaveLength(1)
    expect(w.emitted('blur')).toHaveLength(1)
    await w.setProps({ modelValue: 0 })
    expect(w.classes()).toContain('sunk')
    expect(mount(NebulaField, { attrs: { class: 'sunk focus' } }).classes()).toEqual(expect.arrayContaining(['sunk', 'focus']))
  })

  it('el error lleva clase, icono, alerta e inválido; prevalece sobre el éxito', () => {
    const w = mount(NebulaField, { props: { error: 'Obligatorio', success: 'Bien' } })
    expect(w.classes()).toContain('is-error')
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('.n-field-note').attributes('role')).toBe('alert')
    expect(w.find('.n-field-note').classes()).toContain('is-error')
    expect(w.find('.n-field-note').text()).toContain('Obligatorio')
    expect(w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))).toEqual(expect.arrayContaining(['error', 'warning']))
  })

  it('el éxito lleva su icono y mensaje como estado, sin alerta', () => {
    const w = mount(NebulaField, { props: { success: 'Disponible' } })
    expect(w.classes()).toContain('is-success')
    expect(w.find('.n-field-note').attributes('role')).toBe('status')
    expect(w.find('.n-field-note').classes()).toContain('is-success')
    expect(w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))).toContain('success')
    expect(w.find('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('sin estado muestra la ayuda y ningún icono de estado', () => {
    const w = mount(NebulaField, { props: { hint: 'Como en el RFC' } })
    expect(w.find('.n-field-note').text()).toContain('Como en el RFC')
    expect(w.find('.n-field-note').classes()).not.toContain('is-error')
    expect(w.find('.n-field-note').classes()).not.toContain('is-success')
    expect(w.find('.state-ic').exists()).toBe(false)
  })

  it('área de texto con filas, icono, sufijo, monoespaciado, límites y deshabilitado', async () => {
    const area = mount(NebulaField, { props: { type: 'textarea', rows: 6, modelValue: 'x', error: 'mal' } })
    const off = mount(NebulaField, { props: { type: 'textarea', disabled: true } })
    expect(off.classes()).toContain('disabled')
    expect(off.find('textarea').attributes('disabled')).toBeDefined()
    const textarea = area.find('textarea')
    expect(area.classes()).toContain('ta')
    expect(textarea.attributes('rows')).toBe('6')
    expect(textarea.attributes('aria-invalid')).toBe('true')
    await textarea.setValue('nuevo')
    await textarea.trigger('focus')
    await textarea.trigger('blur')
    expect(area.emitted('update:modelValue')).toEqual([['nuevo']])
    expect(area.emitted('focus')).toHaveLength(1)
    expect(area.emitted('blur')).toHaveLength(1)
    const plain = mount(NebulaField, { props: { type: 'number', icon: 'search', suffix: 'kg', mono: true, min: 1, max: 9, placeholder: 'Peso' } })
    const input = plain.find('input')
    expect(input.attributes()).toMatchObject({ type: 'number', min: '1', max: '9', placeholder: 'Peso' })
    expect(input.classes()).toContain('mono')
    expect(plain.find('.suffix').text()).toBe('kg')
    expect(plain.findComponent(NebulaIcon).props('name')).toBe('search')
    expect(mount(NebulaField).find('textarea').exists()).toBe(false)
    expect(
      mount(NebulaField, { props: { type: 'textarea' } })
        .find('textarea')
        .attributes('rows'),
    ).toBe('4')
  })
})

describe('NebulaField valor y error', () => {
  it('muestra el error junto al control y lo marca inválido', () => {
    const w = mount(NebulaField, { props: { label: 'Nombre', modelValue: '', error: 'Obligatorio' } })
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('[role=alert]').text()).toContain('Obligatorio')
  })

  it('emite el valor al escribir', async () => {
    const w = mount(NebulaField, { props: { modelValue: '' } })
    await w.find('input').setValue('hola')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hola'])
  })
})

describe('NebulaField densidad, cifras y estados', () => {
  it('con tipo number el control usa cifras tabulares; con otro tipo no', () => {
    expect(
      mount(NebulaField, { props: { type: 'number', modelValue: '12' } })
        .find('input')
        .classes(),
    ).toContain('n-num')
    expect(
      mount(NebulaField, { props: { type: 'text', modelValue: '12' } })
        .find('input')
        .classes(),
    ).not.toContain('n-num')
  })

  it('el alto del control sale del token de densidad', () => {
    expect(declaredIn('components/NebulaField.vue', 'input', 'height')).toBe('var(--h-control)')
  })

  it('el error y el éxito llevan icono de su tono, texto y clase', () => {
    const error = mount(NebulaField, { props: { modelValue: '', error: 'Falta' } })
    expect(error.find('.state-ic.e').exists()).toBe(true)
    expect(error.find('.n-field-note').text()).toBe('Falta')
    const success = mount(NebulaField, { props: { modelValue: '', success: 'Bien' } })
    expect(success.find('.state-ic.s').exists()).toBe(true)
    expect(success.find('.n-field-note').text()).toBe('Bien')
  })

  it('un describedBy externo sustituye al mensaje propio y un id propio se conserva', () => {
    const w = mount(NebulaField, { props: { modelValue: '', describedBy: 'otro', id: 'mi-campo', invalid: true } })
    expect(w.find('input').attributes()).toMatchObject({ id: 'mi-campo', 'aria-describedby': 'otro', 'aria-invalid': 'true' })
  })
})

describe('NebulaField autocomplete', () => {
  const control = (props: Record<string, unknown>) => mount(NebulaField, { props: { modelValue: '', ...props } }).find('input, textarea')

  it('sin la prop no pinta el atributo', () => {
    expect(control({}).attributes('autocomplete')).toBeUndefined()
  })

  it('una cadena vacía no se convierte en un valor inventado', () => {
    expect(control({ autocomplete: '' }).attributes('autocomplete')).toBe('')
  })

  it.each(['username', 'off', 'section-a billing username'])('pinta %j tal cual en el input', (value) => {
    expect(control({ autocomplete: value }).attributes('autocomplete')).toBe(value)
  })

  it.each(['email', 'number', 'search'])('con type %s el input recibe el atributo', (type) => {
    const input = control({ type, autocomplete: 'username' })
    expect(input.element.tagName).toBe('INPUT')
    expect(input.attributes('autocomplete')).toBe('username')
  })

  it('con type textarea llega al textarea', () => {
    const area = control({ type: 'textarea', autocomplete: 'street-address' })
    expect(area.element.tagName).toBe('TEXTAREA')
    expect(area.attributes('autocomplete')).toBe('street-address')
  })

  it('cambiar la prop actualiza el atributo y quitarla lo retira', async () => {
    const w = mount(NebulaField, { props: { modelValue: '', autocomplete: 'username' } })
    await w.setProps({ autocomplete: 'email' })
    expect(w.find('input').attributes('autocomplete')).toBe('email')
    await w.setProps({ autocomplete: undefined })
    expect(w.find('input').attributes('autocomplete')).toBeUndefined()
  })

  it('no altera el nombre accesible ni aria-describedby', () => {
    const w = mount(NebulaField, { props: { modelValue: '', label: 'Usuario', autocomplete: 'username' } })
    const input = w.find('input')
    expect(w.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-describedby')).toBe(w.find('.n-field-note').attributes('id'))
  })
})
