import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaMaskedInput from '../src/components/NebulaMaskedInput.vue'
import { createI18n } from '../src/utils/i18n'
import { registerRegion } from '../src/utils/region'
import { echoI18n, provideI18n } from './support/echo-i18n'

try {
  registerRegion({ id: 'test-fr', locale: 'fr-FR', currency: 'EUR', firstDayOfWeek: 1, phoneMask: '## ## ## ## ##' })
} catch {}

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function masked(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaMaskedInput, {
    props: {
      label: 'Teléfono',
      mask: 'phone',
      modelValue: '',
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const field = (w: VueWrapper) => w.find('input').element as HTMLInputElement
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const validations = (w: VueWrapper) => w.emitted('validate')?.map((args) => args[0])

async function enter(w: VueWrapper, value: string, cursor = value.length, inputType = 'insertText') {
  const element = field(w)
  element.value = value
  element.setSelectionRange(cursor, cursor)
  element.dispatchEvent(new InputEvent('input', { inputType, bubbles: true }))
  await w.vm.$nextTick()
}
const leave = async (w: VueWrapper) => {
  await w.find('input').trigger('blur')
}

describe('NebulaMaskedInput escritura', () => {
  it('pegar 5512345678 con ###-###-#### da 551-234-5678', async () => {
    const w = masked({ mask: '###-###-####' })
    await enter(w, '5512345678', 10, 'insertFromPaste')
    expect(models(w)).toEqual(['551-234-5678'])
    expect(field(w).value).toBe('551-234-5678')
  })

  it.each([
    ['abc', ''],
    ['😀', ''],
    ['55a12', '551-2'],
    ['551234567899999', '551-234-5678'],
  ])('el texto %j se filtra a %j', async (typed, expected) => {
    const w = masked()
    await enter(w, typed)
    expect(field(w).value).toBe(expected)
  })

  it('un borrado que solo quitó un literal borra también el dato anterior', async () => {
    const w = masked({ modelValue: '551-234' })
    await enter(w, '551234', 3, 'deleteContentBackward')
    expect(models(w)).toEqual(['552-34'])
    expect(field(w).selectionStart).toBe(2)
  })

  it('un borrado normal en medio conserva el resto y mueve el cursor', async () => {
    const w = masked({ modelValue: '551-234-5678' })
    await enter(w, '551-24-5678', 5, 'deleteContentBackward')
    expect(models(w)).toEqual(['551-245-678'])
    expect(field(w).selectionStart).toBe(5)
  })

  it('escribir en medio mantiene el cursor tras lo escrito', async () => {
    const w = masked({ modelValue: '551-234' })
    await enter(w, '5519-234', 4, 'insertText')
    expect(models(w)).toEqual(['551-923-4'])
    expect(field(w).selectionStart).toBe(5)
  })

  it('borrar todo deja el campo vacío', async () => {
    const w = masked({ modelValue: '5' })
    await enter(w, '', 0, 'deleteContentBackward')
    expect(models(w)).toEqual([''])
  })

  it('escribir limpia el error anterior', async () => {
    const w = masked({ modelValue: '551' })
    await leave(w)
    expect(w.find('[role=alert]').exists()).toBe(true)
    await enter(w, '5512')
    expect(w.find('[role=alert]').exists()).toBe(false)
    expect(w.find('input').attributes('aria-invalid')).toBeUndefined()
  })
})

describe('NebulaMaskedInput validación', () => {
  it('un campo vacío es válido', async () => {
    const w = masked()
    await leave(w)
    expect(validations(w)).toEqual([{ valid: true, reason: null }])
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('un teléfono incompleto avisa con icono y texto', async () => {
    const w = masked({ modelValue: '551-234' })
    await leave(w)
    expect(validations(w)).toEqual([{ valid: false, reason: 'incomplete' }])
    const alert = w.find('[role=alert]')
    expect(alert.text()).toBe('Completa el formato.')
    expect(alert.findComponent(NebulaIcon).props('name')).toBe('error')
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('input').attributes('aria-describedby')).toBe(alert.attributes('id'))
    expect(alert.attributes('id')).toMatch(/\S/)
    expect(w.classes()).toContain('is-error')
  })

  it('una CLABE con dígito verificador incorrecto avisa del dígito', async () => {
    const w = masked({ mask: 'clabe', modelValue: '032180000118359718' })
    await leave(w)
    expect(validations(w)).toEqual([{ valid: false, reason: 'checkDigit' }])
    expect(w.find('[role=alert]').text()).toBe('El dígito verificador no coincide.')
  })

  it('una CLABE correcta es válida y muestra el icono de éxito', async () => {
    const w = masked({ mask: 'clabe', modelValue: '032180000118359719' })
    await leave(w)
    expect(validations(w)).toEqual([{ valid: true, reason: null }])
    expect(w.find('.mi-ok').exists()).toBe(true)
    expect(w.find('.mi-okmsg').text()).toBe('Formato válido')
    expect(w.find('.mi-okmsg').attributes('role')).toBe('status')
    expect(w.find('.mi-okmsg').findComponent(NebulaIcon).props('name')).toBe('success')
    expect(w.find('input').attributes('aria-describedby')).toBe(w.find('.mi-okmsg').attributes('id'))
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('sin validar aún no hay icono de éxito aunque el valor sea válido', () => {
    const w = masked({ mask: 'clabe', modelValue: '032180000118359719' })
    expect(w.find('.mi-ok').exists()).toBe(false)
  })

  it('un RFC se escribe en mayúsculas y se valida', async () => {
    const w = masked({ mask: 'rfc' })
    await enter(w, 'xaxx010101000')
    expect(models(w)).toEqual(['XAXX010101000'])
    await leave(w)
    expect(validations(w)).toEqual([{ valid: true, reason: null }])
  })

  it('un RFC incompleto avisa', async () => {
    const w = masked({ mask: 'rfc', modelValue: 'ABC68052' })
    await leave(w)
    expect(validations(w)![0]).toEqual({ valid: false, reason: 'incomplete' })
  })

  it('un folio con patrón del consumidor se completa', async () => {
    const w = masked({ mask: 'F\\AC-####' })
    await enter(w, '1234')
    expect(models(w)).toEqual(['FAC-1234'])
    await leave(w)
    expect(validations(w)![0].valid).toBe(true)
  })

  it('validate se puede pedir desde fuera', () => {
    const w = masked({ modelValue: '55' })
    ;(w.vm as unknown as { validate: () => void }).validate()
    expect(validations(w)).toEqual([{ valid: false, reason: 'incomplete' }])
  })

  it('la ayuda se muestra sin error y se asocia al campo', () => {
    const w = masked({ hint: 'Diez dígitos' })
    expect(w.find('.mi-hint').text()).toBe('Diez dígitos')
    expect(w.find('input').attributes('aria-describedby')).toBe(w.find('.mi-hint').attributes('id'))
  })

  it('sin aviso ni ayuda no declara aria-describedby', () => {
    expect(masked().find('input').attributes('aria-describedby')).toBeUndefined()
  })
})

describe('NebulaMaskedInput solo lectura y éxito', () => {
  it('en solo lectura no se edita ni se reformatea', async () => {
    const w = masked({ readonly: true, modelValue: '551-234-5678' })
    expect(w.find('input').attributes('readonly')).toBeDefined()
    await enter(w, '5512345679')
    expect(models(w)).toBeUndefined()
    expect(field(w).value).toBe('5512345679')
  })

  it('el éxito se anuncia en inglés con el diccionario inglés', async () => {
    const w = masked({ mask: 'clabe', modelValue: '032180000118359719' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await leave(w)
    expect(w.find('.mi-okmsg').text()).toBe('Valid format')
  })

  it('el texto de éxito sale del diccionario', async () => {
    const w = masked({ mask: 'clabe', modelValue: '032180000118359719' }, { provide: provideI18n(echoI18n) })
    await leave(w)
    expect(w.find('.mi-okmsg').text()).toBe('⟦nebula.maskedinput.valid⟧')
  })

  it('un campo vacío validado no muestra éxito', async () => {
    const w = masked()
    await leave(w)
    expect(w.find('.mi-okmsg').exists()).toBe(false)
  })
})

describe('NebulaMaskedInput formato regional', () => {
  it('sin proveedor el teléfono es de México', async () => {
    const w = masked()
    await enter(w, '5512345678')
    expect(models(w)).toEqual(['551-234-5678'])
  })

  it('con el formato de Estados Unidos cambia la máscara', async () => {
    const w = masked({ region: 'us' })
    await enter(w, '5512345678')
    expect(models(w)).toEqual(['(551) 234-5678'])
  })

  it('con un formato añadido por configuración se aplica su máscara', async () => {
    const w = masked({ region: 'test-fr' })
    await enter(w, '0612345678')
    expect(models(w)).toEqual(['06 12 34 56 78'])
  })

  it('cambiar la región reformatea lo que se escribe a continuación', async () => {
    const w = masked({ region: 'mx' })
    await w.setProps({ region: 'us' })
    await enter(w, '5512345678')
    expect(models(w)).toEqual(['(551) 234-5678'])
  })
})

describe('NebulaMaskedInput estructura y textos', () => {
  it('la etiqueta se asocia al campo y deshabilitado bloquea', () => {
    const w = masked({ disabled: true })
    expect(w.find('label').attributes('for')).toBe(w.find('input').attributes('id'))
    expect(w.find('input').attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('los mensajes salen del diccionario', async () => {
    const w = masked({ modelValue: '55' }, { provide: provideI18n(echoI18n) })
    await leave(w)
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.maskedinput.incomplete⟧')
  })

  it('en inglés los mensajes se traducen', async () => {
    const w = masked({ modelValue: '55' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await leave(w)
    expect(w.find('[role=alert]').text()).toBe('Complete the format.')
  })
})

describe('NebulaMaskedInput camino feliz', () => {
  it('capturar un teléfono completo lo valida', async () => {
    const w = masked()
    await enter(w, '5512345678')
    await leave(w)
    expect(field(w).value).toBe('551-234-5678')
    expect(validations(w)).toEqual([{ valid: true, reason: null }])
  })
})

describe('NebulaMaskedInput aria-readonly', () => {
  it('en solo lectura declara aria-readonly y si no, no lo declara', () => {
    const on = masked({ modelValue: '5', readonly: true })
    expect(on.find('input').attributes('aria-readonly')).toBe('true')
    on.unmount()
    const off = masked({ modelValue: '5' })
    expect(off.find('input').attributes('aria-readonly')).toBeUndefined()
  })
})
