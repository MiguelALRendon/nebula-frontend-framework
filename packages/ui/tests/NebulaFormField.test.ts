import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { NebulaFormField } from '../src'
import { setLocale } from '../src/utils/i18n'

interface Scope {
  id: string
  describedBy?: string
  invalid: boolean
}

const control =
  (tag: string) =>
  ({ id, describedBy, invalid }: Scope) =>
    h(tag, { id, 'aria-describedby': describedBy, 'aria-invalid': invalid || undefined })

const field = (props: Record<string, unknown> = {}, tag = 'input') =>
  mount(NebulaFormField, { props: { label: 'Nombre', ...props }, slots: { default: control(tag) } })

afterEach(() => setLocale('es'))

describe('NebulaFormField', () => {
  it.each(['input', 'select', 'button'])('entrega id, descripción e invalidez a un %s', (tag) => {
    const wrapper = field({ id: 'campo', hint: 'Ayuda', error: 'Falta' }, tag)
    const element = wrapper.find(tag)
    expect(element.attributes('id')).toBe('campo')
    expect(element.attributes('aria-describedby')).toBe('campo-hint campo-error')
    expect(element.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('label').attributes('for')).toBe('campo')
    expect(wrapper.find('#campo-hint').text()).toBe('Ayuda')
    expect(wrapper.find('#campo-error').text()).toBe('Falta')
  })

  it('no describe ni invalida el control sin ayuda ni error', () => {
    const element = field({ error: '' }).find('input')
    expect(element.attributes('aria-describedby')).toBeUndefined()
    expect(element.attributes('aria-invalid')).toBeUndefined()
  })

  it('describe solo lo que existe', () => {
    expect(field({ id: 'a', hint: 'Ayuda' }).find('input').attributes('aria-describedby')).toBe('a-hint')
    expect(field({ id: 'a', error: 'Falta' }).find('input').attributes('aria-describedby')).toBe('a-error')
  })

  it('genera un id distinto por campo cuando no recibe uno', () => {
    const pair = mount(
      defineComponent(() => () => [
        h(NebulaFormField, { label: 'Uno' }, { default: control('input') }),
        h(NebulaFormField, { label: 'Dos' }, { default: control('input') }),
      ]),
    )
    const [first, second] = pair.findAll('input').map((input) => input.attributes('id'))
    expect(first).toBeTruthy()
    expect(first).not.toBe(second)
    expect(pair.findAll('label').map((label) => label.attributes('for'))).toEqual([first, second])
  })

  it('pinta el error como alerta con icono sin registrar iconos', () => {
    const wrapper = field({ error: 'Falta' })
    const alert = wrapper.find('[role=alert]')
    expect(alert.text()).toBe('Falta')
    expect(alert.find('svg.n-icon').exists()).toBe(true)
    expect(wrapper.find('.n-field').classes()).toContain('is-error')
    expect(field().find('[role=alert]').exists()).toBe(false)
  })

  it('marca el obligatorio con asterisco oculto y texto para lector en cada idioma', async () => {
    const wrapper = field({ required: true })
    expect(wrapper.find('.req').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('label .sr-only').text()).toBe('obligatorio')
    setLocale('en')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('label .sr-only').text()).toBe('required')
  })

  it('no anuncia obligatorio si no lo es', () => {
    const wrapper = field()
    expect(wrapper.find('.req').exists()).toBe(false)
    expect(wrapper.find('label .sr-only').exists()).toBe(false)
  })
})
