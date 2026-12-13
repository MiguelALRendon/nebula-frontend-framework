import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick, type Component } from 'vue'
import { NCheckbox, NDatePicker, NField, NSelect, NSwitch } from '../src'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

const OPTIONS = [{ value: 'a', label: 'Alfa' }]
const render = (component: Component, props: Record<string, unknown>) => mount(component, { props, attachTo: document.body })
const external = { id: 'propio', describedBy: 'ayuda error', invalid: true }

const cases: [string, Component, string, Record<string, unknown>][] = [
  ['NField', NField, 'input', {}],
  ['NField textarea', NField, 'textarea', { type: 'textarea' }],
  ['NSelect', NSelect, 'button', { options: OPTIONS }],
  ['NDatePicker', NDatePicker, 'button', {}],
]

describe.each(cases)('%s con etiqueta externa', (_name, component, selector, extra) => {
  it('asocia la etiqueta, la descripción y la invalidez al control', () => {
    const label = document.createElement('label')
    label.htmlFor = 'propio'
    document.body.append(label)
    const wrapper = render(component, { ...extra, ...external })
    const control = wrapper.find(selector)
    expect(label.control).toBe(control.element)
    expect(control.attributes('aria-describedby')).toBe('ayuda error')
    expect(control.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
    expect(wrapper.classes().some((name) => name === 'err' || name === 'is-error')).toBe(true)
  })

  it('sin las props nuevas no marca error ni invalidez', () => {
    const wrapper = render(component, extra)
    expect(wrapper.find(selector).attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.classes()).not.toContain('err')
    expect(wrapper.classes()).not.toContain('is-error')
  })
})

describe('ids derivados', () => {
  it('NField conserva su aria-describedby y lo deriva del id externo', () => {
    const own = render(NField, {}).find('input')
    expect(own.attributes('aria-describedby')).toBe(`${own.attributes('id')}-m`)
    const wrapper = render(NField, { id: 'uno' })
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('uno-m')
    expect(wrapper.find('p').attributes('id')).toBe('uno-m')
  })

  it('NSelect y NDatePicker sin id no ponen id ni descripción en el botón', () => {
    for (const wrapper of [render(NSelect, { options: OPTIONS }), render(NDatePicker, {})]) {
      expect(wrapper.find('button').attributes('id')).toBeUndefined()
      expect(wrapper.find('button').attributes('aria-describedby')).toBeUndefined()
    }
  })

  it('NSelect deriva del id externo la etiqueta propia y las opciones', async () => {
    const wrapper = render(NSelect, { id: 'dos', label: 'Letra', options: OPTIONS })
    expect(wrapper.find('button').attributes('aria-labelledby')).toBe('dos-l dos-v')
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(document.body.querySelector('[role=option]')!.id).toBe('dos-opt-0')
  })

  it('NDatePicker deriva del id externo su etiqueta y marca el icono de error', () => {
    const wrapper = render(NDatePicker, { id: 'tres', label: 'Fecha', invalid: true, success: 'ok' })
    expect(wrapper.find('button').attributes('aria-labelledby')).toBe('tres-l tres-v')
    expect(wrapper.find('.se').exists()).toBe(true)
    expect(wrapper.classes()).not.toContain('ok')
  })
})

describe('marcador de NSelect', () => {
  it('sale del diccionario activo y cede ante la prop', () => {
    expect(render(NSelect, { options: OPTIONS }).find('.val').text()).toBe('Seleccionar…')
    setLocale('en')
    expect(render(NSelect, { options: OPTIONS }).find('.val').text()).toBe('Select…')
    expect(render(NSelect, { options: OPTIONS, placeholder: 'Uno' }).find('.val').text()).toBe('Uno')
  })
})

describe.each([
  ['NCheckbox', NCheckbox],
  ['NSwitch', NSwitch],
])('%s hereda los atributos', (_name, component) => {
  it('recibe id y aria en el botón', () => {
    const wrapper = mount(component, {
      props: { modelValue: false, label: 'Acepto' },
      attrs: { id: 'x', 'aria-describedby': 'y', 'aria-invalid': 'true' },
    })
    expect(wrapper.attributes()).toMatchObject({ id: 'x', 'aria-describedby': 'y', 'aria-invalid': 'true' })
  })
})
