import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { NebulaForm, type FormError, type FormFieldDef, type FormSchema } from '../src'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
})

const form = (fields: FormFieldDef[]): FormSchema => ({ sections: [{ id: 's', title: 'Sección', fields }] })
const text = (name: string, extra: Partial<FormFieldDef> = {}): FormFieldDef => ({ name, label: name.toUpperCase(), control: 'text', ...extra })
const options = [{ value: 'mx', label: 'México' }]
const everything: FormFieldDef[] = [
  text('nombre'),
  text('importe', { control: 'number' }),
  text('correo', { control: 'email' }),
  text('notas', { control: 'textarea' }),
  text('pais', { control: 'select', options }),
  text('inicio', { control: 'date' }),
  text('acepta', { control: 'checkbox' }),
  text('activo', { control: 'switch' }),
]

const render = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(NebulaForm, { props: { label: 'Alta', ...props }, slots, attachTo: document.body, global: { stubs: { teleport: true } } })

const fieldOf = (wrapper: VueWrapper, label: string) => wrapper.findAll('.ff').find((node) => node.find('label').text().startsWith(label))!
const control = (wrapper: VueWrapper, label: string) => fieldOf(wrapper, label).find('input, textarea, button')
const errorOf = (wrapper: VueWrapper, label: string) => fieldOf(wrapper, label).find('.ff-error')
const send = async (wrapper: VueWrapper) => {
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}
const last = (wrapper: VueWrapper, event: string) => wrapper.emitted(event)?.at(-1)?.[0]
const type = (wrapper: VueWrapper, label: string, value: string) => control(wrapper, label).setValue(value)
const leave = (wrapper: VueWrapper, label: string) => control(wrapper, label).trigger('blur')

describe('NebulaForm: estructura', () => {
  it('sin esquema ni slot pinta un formulario con nombre y envía un modelo vacío', async () => {
    const wrapper = render()
    expect(wrapper.find('form').attributes('aria-label')).toBe('Alta')
    expect(wrapper.find('form').attributes('novalidate')).toBeDefined()
    expect(wrapper.findAll('section')).toHaveLength(0)
    await send(wrapper)
    expect(wrapper.emitted('submit')).toEqual([[{}]])
    expect(wrapper.find('button[type=submit]').attributes('hidden')).toBeDefined()
  })

  it('pinta cada campo en su sección, con sus columnas y el slot después', () => {
    const schema: FormSchema = {
      sections: [
        { id: 'a', title: 'Uno', fields: [text('a')] },
        { id: 'b', title: 'Dos', columns: 3, description: 'Detalle', showDescription: true, fields: [text('b'), text('c')] },
      ],
    }
    const wrapper = render({ schema }, { default: '<p class="extra">manual</p>' })
    const sections = wrapper.findAll('section')
    expect(sections.map((section) => section.findAll('.ff').length)).toEqual([1, 2])
    expect(sections[1].find('.cols-3').exists()).toBe(true)
    expect(sections[1].find('.fs-description').text()).toBe('Detalle')
    expect(wrapper.find('section ~ .extra').exists()).toBe(true)
  })

  it('asocia la etiqueta externa y la ayuda a cada control', () => {
    const wrapper = render({ schema: form(everything.map((field) => ({ ...field, hint: `Ayuda ${field.name}` }))) })
    for (const field of everything) {
      const node = fieldOf(wrapper, field.label)
      const element = node.find('input, textarea, button').element as HTMLElement
      expect(node.find('label').element.control, field.name).toBe(element)
      expect(element.getAttribute('aria-describedby'), field.name).toBe(node.find('.ff-hint').attributes('id'))
      expect(element.hasAttribute('aria-invalid'), field.name).toBe(false)
    }
    expect(wrapper.findAll('label')).toHaveLength(everything.length)
    expect(control(wrapper, 'IMPORTE').attributes('type')).toBe('number')
    expect(fieldOf(wrapper, 'IMPORTE').find('.nf-number').exists()).toBe(true)
    expect(fieldOf(wrapper, 'NOMBRE').find('.nf-number').exists()).toBe(false)
  })

  it('oculta y deja de validar el campo que visibleWhen descarta', async () => {
    const schema = form([text('tipo'), text('rfc', { required: true, visibleWhen: (model) => model.tipo === 'empresa' })])
    const wrapper = render({ schema })
    expect(wrapper.findAll('.ff')).toHaveLength(1)
    await send(wrapper)
    expect(wrapper.emitted('submit')).toHaveLength(1)
    await type(wrapper, 'TIPO', 'empresa')
    expect(wrapper.findAll('.ff')).toHaveLength(2)
    await send(wrapper)
    expect(wrapper.emitted('submit')).toHaveLength(1)
    expect((last(wrapper, 'invalid') as FormError[]).map((error) => error.name)).toEqual(['rfc'])
  })
})

describe('NebulaForm: valores y saneo', () => {
  it('no sanea mientras se escribe y sí al salir del campo', async () => {
    const wrapper = render({ schema: form([text('nombre')]) })
    await type(wrapper, 'NOMBRE', 'ana ')
    expect(last(wrapper, 'update:modelValue')).toEqual({ nombre: 'ana ' })
    await leave(wrapper, 'NOMBRE')
    expect(last(wrapper, 'update:modelValue')).toEqual({ nombre: 'ana' })
    expect((control(wrapper, 'NOMBRE').element as HTMLInputElement).value).toBe('ana')
  })

  it.each([
    [true, 'x'],
    [false, '<b>x</b>'],
  ])('con sanitize=%s envía %s', async (sanitize, sent) => {
    const wrapper = render({ schema: form([text('nombre')]), sanitize })
    await type(wrapper, 'NOMBRE', '<b>x</b>')
    await send(wrapper)
    expect(last(wrapper, 'submit')).toEqual({ nombre: sent })
    expect(last(wrapper, 'update:modelValue')).toEqual({ nombre: sent })
  })

  it('convierte el número al salir y al enviar, y vacío queda sin valor', async () => {
    const wrapper = render({ schema: form([text('importe', { control: 'number' })]) })
    await type(wrapper, 'IMPORTE', '1.5')
    expect(last(wrapper, 'update:modelValue')).toEqual({ importe: '1.5' })
    await leave(wrapper, 'IMPORTE')
    expect(last(wrapper, 'update:modelValue')).toEqual({ importe: 1.5 })
    await type(wrapper, 'IMPORTE', '')
    await send(wrapper)
    expect(last(wrapper, 'submit')).toEqual({ importe: undefined })
  })

  it('emite copias y sigue a modelValue sin mutarlo', async () => {
    const model = { nombre: 'uno' }
    const wrapper = render({ schema: form([text('nombre')]), modelValue: model })
    await type(wrapper, 'NOMBRE', 'dos')
    expect(model.nombre).toBe('uno')
    const first = last(wrapper, 'update:modelValue')
    await type(wrapper, 'NOMBRE', 'tres')
    expect(first).toEqual({ nombre: 'dos' })
    await wrapper.setProps({ modelValue: { nombre: 'cuatro' } })
    expect((control(wrapper, 'NOMBRE').element as HTMLInputElement).value).toBe('cuatro')
  })

  it('una fecha elegida en un obligatorio no da error aunque el anfitrión no actualice modelValue', async () => {
    const wrapper = render({ schema: form([text('inicio', { control: 'date', required: true })]), modelValue: {} })
    await control(wrapper, 'INICIO').trigger('click')
    await flushPromises()
    await wrapper.findAll('[role=gridcell]')[0].trigger('click')
    await flushPromises()
    expect(errorOf(wrapper, 'INICIO').exists()).toBe(false)
    expect((last(wrapper, 'update:modelValue') as Record<string, string>).inicio).toMatch(/^\d{4}-\d{2}-01$/)
    await send(wrapper)
    expect(wrapper.emitted('invalid')).toBeUndefined()
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })

  it('select, checkbox y switch validan al cambiar', async () => {
    const validate = () => 'No permitido'
    const wrapper = render({
      schema: form([
        text('pais', { control: 'select', options, rules: { validate } }),
        text('acepta', { control: 'checkbox', required: true }),
        text('activo', { control: 'switch', rules: { validate } }),
      ]),
      modelValue: { acepta: true },
    })
    await control(wrapper, 'PAIS').trigger('click')
    await flushPromises()
    await wrapper.find('[role=option]').trigger('click')
    expect(errorOf(wrapper, 'PAIS').text()).toBe('No permitido')
    expect(control(wrapper, 'PAIS').attributes('aria-invalid')).toBe('true')
    await control(wrapper, 'ACEPTA').trigger('click')
    expect(errorOf(wrapper, 'ACEPTA').text()).toBe('Este campo es obligatorio.')
    expect(control(wrapper, 'ACEPTA').attributes('aria-required')).toBe('true')
    await control(wrapper, 'ACEPTA').trigger('click')
    expect(errorOf(wrapper, 'ACEPTA').exists()).toBe(false)
    await control(wrapper, 'ACTIVO').trigger('click')
    expect(errorOf(wrapper, 'ACTIVO').text()).toBe('No permitido')
    expect(control(wrapper, 'ACTIVO').attributes('aria-required')).toBeUndefined()
    expect(last(wrapper, 'update:modelValue')).toEqual({ acepta: true, pais: 'mx', activo: true })
  })
})

describe('NebulaForm: validación y envío', () => {
  const schema = form([text('nombre', { required: true }), text('clave', { rules: { minLength: 3 } })])

  it('con errores emite invalid, no submit, resume y enfoca el primero', async () => {
    const wrapper = render({ schema, modelValue: { nombre: '   ', clave: 'ab' } })
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
    await send(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(last(wrapper, 'invalid')).toEqual([
      { name: 'nombre', label: 'NOMBRE', message: 'Este campo es obligatorio.' },
      { name: 'clave', label: 'CLAVE', message: 'Escribe al menos 3 caracteres.' },
    ])
    expect(wrapper.find('.nf-summary').attributes('role')).toBe('alert')
    expect(wrapper.find('.nf-summary-title').text()).toBe('Hay 2 errores en el formulario.')
    expect(wrapper.find('.nf-summary-title .n-icon').exists()).toBe(true)
    expect(document.activeElement).toBe(control(wrapper, 'NOMBRE').element)
    const link = wrapper.findAll('.nf-summary-link')[1]
    expect(link.attributes('href')).toBe(`#${control(wrapper, 'CLAVE').attributes('id')}`)
    await link.trigger('click')
    expect(document.activeElement).toBe(control(wrapper, 'CLAVE').element)
  })

  it('el resumen se actualiza al corregir y desaparece sin errores', async () => {
    const wrapper = render({ schema, modelValue: { clave: 'ab' } })
    await send(wrapper)
    await type(wrapper, 'CLAVE', 'abc')
    await leave(wrapper, 'CLAVE')
    expect(wrapper.find('.nf-summary-title').text()).toBe('Hay 1 error en el formulario.')
    await type(wrapper, 'NOMBRE', 'ana')
    await leave(wrapper, 'NOMBRE')
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
  })

  it('salir de un campo muestra su error sin abrir el resumen', async () => {
    const wrapper = render({ schema })
    await leave(wrapper, 'NOMBRE')
    expect(errorOf(wrapper, 'NOMBRE').text()).toBe('Este campo es obligatorio.')
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
  })

  it('traduce los mensajes y formatea sus cifras', async () => {
    setLocale('en')
    const wrapper = render({ schema: form([text('importe', { control: 'number', rules: { max: 1000 } })]), modelValue: { importe: 2000 } })
    await send(wrapper)
    expect(errorOf(wrapper, 'IMPORTE').text()).toBe('The maximum value is 1,000.')
    expect(wrapper.find('.nf-summary-title').text()).toBe('There is 1 error in the form.')
  })
})

describe('NebulaForm: acciones', () => {
  const schema = form([text('nombre', { required: true })])
  const save = (wrapper: VueWrapper) => wrapper.find('.fa-save')

  it('no pinta acciones sin showActions', () => {
    expect(render({ schema }).find('.n-form-actions').exists()).toBe(false)
  })

  it('pasa saving a la barra', () => {
    const wrapper = render({ schema, showActions: true, saving: true })
    expect(wrapper.find('.fa-cancel').attributes('disabled')).toBeDefined()
  })

  it('editar habilita Guardar, envía una vez y markPristine lo deshabilita', async () => {
    const wrapper = render({ schema, showActions: true, modelValue: { nombre: 'ana' } })
    expect(save(wrapper).attributes('disabled')).toBeDefined()
    await type(wrapper, 'NOMBRE', 'eva')
    expect(save(wrapper).attributes('disabled')).toBeUndefined()
    const submit = vi.fn()
    wrapper.find('form').element.addEventListener('submit', submit)
    await save(wrapper).trigger('click')
    await flushPromises()
    expect(submit).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('submit')).toEqual([[{ nombre: 'eva' }]])
    ;(wrapper.vm as unknown as { markPristine(): void }).markPristine()
    await nextTick()
    expect(save(wrapper).attributes('disabled')).toBeDefined()
  })

  it('Cancelar restaura, limpia errores, emite la copia inicial y cancel', async () => {
    const wrapper = render({ schema, showActions: true, modelValue: { nombre: 'ana' } })
    await type(wrapper, 'NOMBRE', '')
    await send(wrapper)
    expect(wrapper.find('.nf-summary').exists()).toBe(true)
    await wrapper.find('.fa-cancel').trigger('click')
    expect((control(wrapper, 'NOMBRE').element as HTMLInputElement).value).toBe('ana')
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
    expect(errorOf(wrapper, 'NOMBRE').exists()).toBe(false)
    expect(last(wrapper, 'update:modelValue')).toEqual({ nombre: 'ana' })
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(save(wrapper).attributes('disabled')).toBeDefined()
  })
})

describe('NebulaForm: solo lectura', () => {
  const values = { nombre: 'Ana', importe: '1234.5', correo: 'a@b.mx', pais: 'mx', inicio: '2026-03-05', acepta: true, activo: false }
  const shown = (wrapper: VueWrapper) => wrapper.findAll('dd').map((node) => node.text())

  it.each([
    ['mx', '1,234.5', '5/3/2026'],
    ['us', '1,234.5', '3/5/2026'],
    ['ca', '1,234.5', '2026-03-05'],
  ])('muestra los valores con el formato de %s, sin controles ni acciones', (region, amount, date) => {
    setRegion(region)
    const wrapper = render({ schema: form(everything), modelValue: values, readonly: true, showActions: true })
    expect(shown(wrapper)).toEqual(['Ana', amount, 'a@b.mx', 'Sin valor', 'México', date, 'Sí', 'No'])
    expect(wrapper.findAll('input, textarea, button:not([type=submit])')).toHaveLength(0)
    expect(wrapper.find('.n-form-actions').exists()).toBe(false)
  })

  it('usa el valor cuando la opción no existe y no envía', async () => {
    const wrapper = render({ schema: form([text('pais', { control: 'select', required: true })]), modelValue: { pais: 'zz' }, readonly: true })
    expect(shown(wrapper)).toEqual(['zz'])
    await send(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.emitted('invalid')).toBeUndefined()
  })
})

describe('NebulaForm: correcciones de auditoría', () => {
  const pristineSave = (wrapper: VueWrapper) => wrapper.find('.fa-save').attributes('disabled') !== undefined
  const markPristine = async (wrapper: VueWrapper) => {
    ;(wrapper.vm as unknown as { markPristine(): void }).markPristine()
    await nextTick()
  }
  const badInput = (wrapper: VueWrapper, label: string) =>
    Object.defineProperty(control(wrapper, label).element, 'validity', { configurable: true, value: { badInput: true } })

  it('mientras saving, ni Enter ni el submit oculto envían', async () => {
    const wrapper = render({ schema: form([text('nombre', { required: true })]), saving: true, modelValue: { nombre: 'ana' } })
    await send(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.emitted('invalid')).toBeUndefined()
    await wrapper.setProps({ saving: false })
    await send(wrapper)
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })

  it.each([false, true])('un número mal escrito da error de formato y no envía (obligatorio: %s)', async (required) => {
    const wrapper = render({ schema: form([text('importe', { control: 'number', required })]) })
    badInput(wrapper, 'IMPORTE')
    await leave(wrapper, 'IMPORTE')
    expect(errorOf(wrapper, 'IMPORTE').text()).toBe('Escribe un número válido.')
    await send(wrapper)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(last(wrapper, 'invalid')).toEqual([{ name: 'importe', label: 'IMPORTE', message: 'Escribe un número válido.' }])
  })

  it('deshacer lo escrito o lo marcado en un campo ausente no deja cambios', async () => {
    const wrapper = render({ schema: form([text('nombre'), text('acepta', { control: 'checkbox' })]), showActions: true })
    await type(wrapper, 'NOMBRE', 'a')
    expect(pristineSave(wrapper)).toBe(false)
    await type(wrapper, 'NOMBRE', '')
    expect(pristineSave(wrapper)).toBe(true)
    await control(wrapper, 'ACEPTA').trigger('click')
    await control(wrapper, 'ACEPTA').trigger('click')
    expect(pristineSave(wrapper)).toBe(true)
  })

  it('markPristine antes del blur de un numérico no vuelve a ensuciar', async () => {
    const wrapper = render({ schema: form([text('importe', { control: 'number' }), text('nombre')]), showActions: true })
    await type(wrapper, 'IMPORTE', '3')
    await type(wrapper, 'NOMBRE', 'ana ')
    await markPristine(wrapper)
    await leave(wrapper, 'IMPORTE')
    await leave(wrapper, 'NOMBRE')
    expect(pristineSave(wrapper)).toBe(true)
  })

  it('markPristine limpia errores y resumen', async () => {
    const wrapper = render({ schema: form([text('nombre', { required: true })]) })
    await send(wrapper)
    await markPristine(wrapper)
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
    expect(errorOf(wrapper, 'NOMBRE').exists()).toBe(false)
    await leave(wrapper, 'NOMBRE')
    expect(wrapper.find('.nf-summary').exists()).toBe(false)
  })

  it('una fecha obligatoria se valida al salir sin abrir el calendario', async () => {
    const wrapper = render({ schema: form([text('inicio', { control: 'date', required: true })]) })
    await leave(wrapper, 'INICIO')
    expect(errorOf(wrapper, 'INICIO').text()).toBe('Este campo es obligatorio.')
  })

  it('al abrir el calendario la salida del disparador no valida', async () => {
    const wrapper = render({ schema: form([text('inicio', { control: 'date', required: true })]) })
    await control(wrapper, 'INICIO').trigger('click')
    await leave(wrapper, 'INICIO')
    expect(errorOf(wrapper, 'INICIO').exists()).toBe(false)
  })

  it('los nombres heredados de Object no muestran errores ni valores falsos', async () => {
    const wrapper = render({ schema: form([text('constructor'), text('toString'), text('valueOf', { control: 'number' })]) })
    expect(wrapper.findAll('.ff-error')).toHaveLength(0)
    expect((control(wrapper, 'CONSTRUCTOR').element as HTMLInputElement).value).toBe('')
    await leave(wrapper, 'TOSTRING')
    expect(wrapper.findAll('.ff-error')).toHaveLength(0)
    await send(wrapper)
    expect(wrapper.emitted('invalid')).toBeUndefined()
    expect(Object.values(last(wrapper, 'submit') as object).filter((value) => value !== undefined)).toEqual([])
    const readonly = render({ schema: form([text('constructor')]), readonly: true })
    expect(readonly.find('dd').text()).toBe('Sin valor')
  })

  it('un nombre con espacios conserva la descripción y el foco', async () => {
    const wrapper = render({ schema: form([text('razón social', { required: true, hint: 'Ayuda' })]) })
    await send(wrapper)
    const input = wrapper.find('input')
    const ids = input.attributes('aria-describedby')!.split(' ')
    expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual(['Ayuda', 'Este campo es obligatorio.'])
    expect(document.activeElement).toBe(input.element)
  })
})
