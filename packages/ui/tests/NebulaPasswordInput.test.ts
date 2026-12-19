import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaPasswordInput from '../src/components/NebulaPasswordInput.vue'
import { icons } from '../src/icons'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function password(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaPasswordInput, {
    props: {
      label: 'Contraseña',
      modelValue: '',
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const input = (w: VueWrapper) => w.find('input')
const eye = (w: VueWrapper) => w.find('.pw-eye')

describe('NebulaPasswordInput mostrar y ocultar', () => {
  it('empieza oculta y el botón alterna el tipo y aria-pressed', async () => {
    const w = password({ modelValue: 'secreto' })
    expect(input(w).attributes('type')).toBe('password')
    expect(eye(w).attributes('aria-pressed')).toBe('false')
    await eye(w).trigger('click')
    expect(input(w).attributes('type')).toBe('text')
    expect(eye(w).attributes('aria-pressed')).toBe('true')
    await eye(w).trigger('click')
    expect(input(w).attributes('type')).toBe('password')
  })

  it('el botón cambia de icono y de etiqueta del diccionario', async () => {
    const w = password()
    expect(eye(w).findComponent(NebulaIcon).props('name')).toBe('eye')
    expect(eye(w).attributes('aria-label')).toBe('Mostrar contraseña')
    await eye(w).trigger('click')
    expect(eye(w).findComponent(NebulaIcon).props('name')).toBe('eye-off')
    expect(eye(w).attributes('aria-label')).toBe('Ocultar contraseña')
  })

  it('el icono de ojo tachado existe en el registro', () => {
    expect(icons['eye-off']).toBeTypeOf('function')
  })

  it('deshabilitado bloquea el campo y el botón', () => {
    const w = password({ disabled: true })
    expect(input(w).attributes('disabled')).toBeDefined()
    expect(eye(w).attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('el botón no envía formularios', () => {
    expect(eye(password()).attributes('type')).toBe('button')
  })
})

describe('NebulaPasswordInput fortaleza', () => {
  it.each([
    ['abc', 0, 'error', 'error', 'Muy débil'],
    ['abcdefgh', 1, 'error', 'error', 'Débil'],
    ['abcd1234', 2, 'warning', 'warning', 'Aceptable'],
    ['Abcd1234', 3, 'info', 'info', 'Buena'],
    ['Tr0ub4dor&3xyz', 4, 'success', 'success', 'Excelente'],
  ])('%j da nivel %i con tono %s, icono %s y texto %s', (text, level, tone, icon, label) => {
    const w = password({ modelValue: text })
    const strength = w.find('.pw-strength')
    expect(strength.attributes('data-level')).toBe(String(level))
    expect(strength.classes()).toContain(`is-${tone}`)
    expect(strength.findComponent(NebulaIcon).props('name')).toBe(icon)
    expect(strength.find('.pw-text').text()).toBe(`Fortaleza: ${label}`)
    expect(w.findAll('.pw-seg.is-on')).toHaveLength(level)
    expect(w.findAll('.pw-seg')).toHaveLength(4)
  })

  it('sin texto no se muestra el indicador', () => {
    expect(password().find('.pw-strength').exists()).toBe(false)
  })

  it('con showStrength en falso no se muestra', () => {
    expect(password({ modelValue: 'abc', showStrength: false }).find('.pw-strength').exists()).toBe(false)
  })

  it('la fortaleza se anuncia con aria-live polite y se asocia al campo', () => {
    const w = password({ modelValue: 'abc' })
    const info = w.find('.pw-info')
    expect(info.attributes('aria-live')).toBe('polite')
    expect(input(w).attributes('aria-describedby')).toBe(info.attributes('id'))
    expect(info.attributes('id')).toMatch(/\S/)
  })

  it('sin indicador ni ayuda no declara aria-describedby', () => {
    expect(input(password()).attributes('aria-describedby')).toBeUndefined()
  })

  it('el nivel cambia el texto y el icono al escribir', async () => {
    const w = password({ modelValue: 'abc' })
    await input(w).setValue('Tr0ub4dor&3xyz')
    expect(w.find('.pw-text').text()).toBe('Fortaleza: Excelente')
    expect(w.find('.pw-strength').findComponent(NebulaIcon).props('name')).toBe('success')
  })

  it('los textos salen del diccionario y en inglés se traducen', () => {
    const echo = password({ modelValue: 'abc' }, { provide: provideI18n(echoI18n) })
    expect(echo.find('.pw-text').text()).toBe('⟦nebula.passwordinput.strength {"level":"⟦nebula.passwordinput.level0⟧"}⟧')
    expect(eye(echo).attributes('aria-label')).toBe('⟦nebula.passwordinput.show⟧')
    echo.unmount()
    const en = password({ modelValue: 'Abcd1234' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(en.find('.pw-text').text()).toBe('Strength: Good')
    expect(eye(en).attributes('aria-label')).toBe('Show password')
  })

  it('la ayuda se muestra y se asocia', () => {
    const w = password({ hint: 'Mínimo 8 caracteres' })
    expect(w.find('.pw-hint').text()).toBe('Mínimo 8 caracteres')
    expect(input(w).attributes('aria-describedby')).toBeDefined()
  })
})

describe('NebulaPasswordInput estructura', () => {
  it('declara autocomplete nueva contraseña por defecto y admite otro valor', () => {
    expect(input(password()).attributes('autocomplete')).toBe('new-password')
    expect(input(password({ autocomplete: 'current-password' })).attributes('autocomplete')).toBe('current-password')
  })

  it('la etiqueta se asocia al campo', () => {
    const w = password()
    expect(w.find('label').attributes('for')).toBe(input(w).attributes('id'))
  })
})

describe('NebulaPasswordInput camino feliz', () => {
  it('escribir emite el valor y muestra la fortaleza', async () => {
    const w = password()
    await input(w).setValue('Abcd1234')
    expect(w.emitted('update:modelValue')).toEqual([['Abcd1234']])
    expect(w.find('.pw-text').text()).toBe('Fortaleza: Buena')
  })
})
