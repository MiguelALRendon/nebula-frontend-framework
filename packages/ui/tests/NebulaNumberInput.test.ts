import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaNumberInput from '../src/components/NebulaNumberInput.vue'
import { icons, registerIcons } from '../src/icons'
import { createI18n } from '../src/utils/i18n'
import { registerRegion } from '../src/utils/region'
import { echoI18n, provideI18n } from './support/echo-i18n'

try {
  registerRegion({ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })
} catch {}

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function numberInput(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaNumberInput, {
    props: {
      label: 'Cantidad',
      modelValue: null,
      region: 'mx',
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as number | null }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const field = (w: VueWrapper) => w.find('input')
const buttons = (w: VueWrapper) => w.findAll('button')
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const type = async (w: VueWrapper, text: string) => {
  await field(w).trigger('focus')
  await field(w).setValue(text)
  await field(w).trigger('blur')
}

describe('NebulaNumberInput texto inválido', () => {
  it.each(['abc', '1e9', '1.234,5', '--1', '1,23', '$5'])('%j se rechaza, avisa y restaura el último valor', async (text) => {
    const w = numberInput({ modelValue: 5 })
    await type(w, text)
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('5')
    expect(w.find('[role=alert]').text()).toBe('Escribe un número válido.')
    expect(field(w).attributes('aria-invalid')).toBe('true')
    expect(w.classes()).toContain('is-error')
  })

  it('el aviso lleva icono y texto y se anuncia con aria-describedby', async () => {
    const w = numberInput({ modelValue: 5 })
    await type(w, 'abc')
    const alert = w.find('[role=alert]')
    expect(alert.findComponent(NebulaIcon).props('name')).toBe('error')
    expect(field(w).attributes('aria-describedby')).toBe(alert.attributes('id'))
    expect(alert.attributes('id')).toMatch(/\S/)
  })

  it('sin aviso no hay aria-invalid ni aria-describedby', () => {
    const w = numberInput({ modelValue: 5 })
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
    expect(field(w).attributes('aria-describedby')).toBeUndefined()
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('escribir de nuevo quita el aviso', async () => {
    const w = numberInput({ modelValue: 5 })
    await type(w, 'abc')
    await field(w).trigger('focus')
    await field(w).setValue('6')
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('un error recibido por propiedad se muestra y tiene prioridad', async () => {
    const w = numberInput({ modelValue: 5, error: 'Cantidad no disponible' })
    expect(w.find('[role=alert]').text()).toBe('Cantidad no disponible')
    expect(field(w).attributes('aria-invalid')).toBe('true')
    await type(w, 'abc')
    expect(w.find('[role=alert]').text()).toBe('Cantidad no disponible')
  })

  it('la ayuda se muestra sin error y se asocia al campo', () => {
    const w = numberInput({ hint: 'Unidades por caja' })
    expect(w.find('.ni-hint').text()).toBe('Unidades por caja')
    expect(field(w).attributes('aria-describedby')).toBe(w.find('.ni-hint').attributes('id'))
  })
})

describe('NebulaNumberInput límites y pasos', () => {
  it('con min 0, max 3 y paso 1 tres clics en más llegan a 3 y el cuarto no cambia', async () => {
    const w = numberInput({ min: 0, max: 3, step: 1, modelValue: 0 })
    for (let index = 0; index < 3; index += 1) await buttons(w)[1].trigger('click')
    expect(models(w)).toEqual([1, 2, 3])
    expect(buttons(w)[1].attributes('disabled')).toBeDefined()
    await buttons(w)[1].trigger('click')
    expect(models(w)).toEqual([1, 2, 3])
  })

  it('el botón menos se deshabilita en el mínimo y el más en el máximo', async () => {
    const w = numberInput({ min: 0, max: 3, modelValue: 0 })
    expect(buttons(w)[0].attributes('disabled')).toBeDefined()
    expect(buttons(w)[1].attributes('disabled')).toBeUndefined()
    await w.setProps({ modelValue: 3 })
    expect(buttons(w)[0].attributes('disabled')).toBeUndefined()
    expect(buttons(w)[1].attributes('disabled')).toBeDefined()
  })

  it('fuera de rango al escribir recorta al límite y avisa con el rango del diccionario', async () => {
    const w = numberInput({ min: 0, max: 10, modelValue: 5 })
    await type(w, '50')
    expect(models(w)).toEqual([10])
    expect(w.find('[role=alert]').text()).toBe('El valor debe estar entre 0 y 10.')
  })

  it('con un solo límite el aviso nombra solo ese límite', async () => {
    const lower = numberInput({ min: 5, modelValue: 6 })
    await type(lower, '1')
    expect(lower.find('[role=alert]').text()).toBe('El valor mínimo es 5.')
    lower.unmount()
    const upper = numberInput({ max: 5, modelValue: 4 })
    await type(upper, '9')
    expect(upper.find('[role=alert]').text()).toBe('El valor máximo es 5.')
  })

  it('el máximo menor que el mínimo se colapsa al mínimo', async () => {
    const w = numberInput({ min: 10, max: 5, modelValue: 10 })
    await type(w, '7')
    expect(field(w).element.value).toBe('10')
    expect(buttons(w)[1].attributes('disabled')).toBeDefined()
  })

  it.each([0, -2, Number.NaN])('un paso %s suma de uno en uno', async (step) => {
    const w = numberInput({ step, modelValue: 4 })
    await buttons(w)[1].trigger('click')
    expect(models(w)).toEqual([5])
  })

  it('el paso decimal no arrastra error de coma flotante', async () => {
    const w = numberInput({ step: 0.1, modelValue: 0.2 })
    await buttons(w)[1].trigger('click')
    expect(models(w)).toEqual([0.3])
  })

  it('desde vacío el primer clic parte de cero', async () => {
    const w = numberInput({ step: 5 })
    await buttons(w)[1].trigger('click')
    expect(models(w)).toEqual([5])
  })
})

describe('NebulaNumberInput bloqueos', () => {
  it('deshabilitado bloquea botones, campo y teclado', async () => {
    const w = numberInput({ modelValue: 5, disabled: true })
    expect(buttons(w).map((button) => button.attributes('disabled'))).not.toContain(undefined)
    expect(field(w).attributes('disabled')).toBeDefined()
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toBeUndefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('solo lectura bloquea botones, teclado y rueda pero deja ver el valor', async () => {
    const w = numberInput({ modelValue: 5, readonly: true })
    expect(field(w).attributes('readonly')).toBeDefined()
    expect(buttons(w).every((button) => button.attributes('disabled') !== undefined)).toBe(true)
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    field(w).element.focus()
    field(w).element.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }))
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('5')
  })

  it('habilitado deja los botones activos y fuera del orden de tabulación', () => {
    const w = numberInput({ modelValue: 5 })
    expect(buttons(w).map((button) => button.attributes('disabled'))).toEqual([undefined, undefined])
    expect(buttons(w).map((button) => button.attributes('tabindex'))).toEqual(['-1', '-1'])
  })
})

describe('NebulaNumberInput valores y regiones', () => {
  it('-0 emite 0', async () => {
    const w = numberInput({ modelValue: 5 })
    await type(w, '-0')
    expect(models(w)).toEqual([0])
    expect(Object.is(models(w)![0], 0)).toBe(true)
  })

  it('el vacío emite null', async () => {
    const w = numberInput({ modelValue: 5 })
    await type(w, '')
    expect(models(w)).toEqual([null])
    expect(field(w).element.value).toBe('')
  })

  it('en México 1,234.5 emite 1234.5 y se muestra con separador', async () => {
    const w = numberInput({ modelValue: null })
    await type(w, '1,234.5')
    expect(models(w)).toEqual([1234.5])
    expect(field(w).element.value).toBe('1,234.5')
  })

  it('en la región de prueba 1.234,5 emite 1234.5 y 1,234.5 se rechaza', async () => {
    const w = numberInput({ region: 'test-de' })
    await type(w, '1.234,5')
    expect(models(w)).toEqual([1234.5])
    expect(field(w).element.value).toBe('1.234,5')
    await type(w, '9,999.9')
    expect(w.find('[role=alert]').text()).toBe('Escribe un número válido.')
  })

  it.each([
    ['mx', '1,234.5'],
    ['us', '1,234.5'],
    ['ca', '1,234.5'],
    ['test-de', '1.234,5'],
  ])('la región %s muestra 1234.5 como %s', (region, text) => {
    expect(field(numberInput({ region, modelValue: 1234.5 })).element.value).toBe(text)
  })

  it('la precisión redondea lo tecleado', async () => {
    const w = numberInput({ precision: 2 })
    await type(w, '1.2345')
    expect(models(w)).toEqual([1.23])
  })

  it('el valor se muestra con cifras tabulares a la derecha', () => {
    expect(field(numberInput({ modelValue: 3 })).classes()).toContain('n-num')
  })

  it('al enfocar quita el separador de miles', async () => {
    const w = numberInput({ modelValue: 1234567 })
    expect(field(w).element.value).toBe('1,234,567')
    await field(w).trigger('focus')
    expect(field(w).element.value).toBe('1234567')
  })
})

describe('NebulaNumberInput teclado y rueda', () => {
  it('ArrowUp y ArrowDown suman y restan un paso', async () => {
    const w = numberInput({ modelValue: 5, step: 2 })
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    expect(models(w)).toEqual([7, 5, 3])
  })

  it('Enter confirma lo escrito', async () => {
    const w = numberInput({ modelValue: 5 })
    await field(w).trigger('focus')
    await field(w).setValue('9')
    await field(w).trigger('keydown', { key: 'Enter' })
    expect(models(w)).toEqual([9])
  })

  it('la rueda con foco suma o resta y sin foco no hace nada', async () => {
    const w = numberInput({ modelValue: 5 })
    field(w).element.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }))
    expect(models(w)).toBeUndefined()
    field(w).element.focus()
    const up = new WheelEvent('wheel', { deltaY: -100, cancelable: true })
    field(w).element.dispatchEvent(up)
    await w.vm.$nextTick()
    field(w).element.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true }))
    expect(up.defaultPrevented).toBe(true)
    expect(models(w)).toEqual([6, 5])
  })
})

describe('NebulaNumberInput estructura, textos e iconos', () => {
  it('declara el patrón spinbutton con sus valores', () => {
    const w = numberInput({ modelValue: 5, min: 0, max: 10 })
    expect(field(w).attributes('role')).toBe('spinbutton')
    expect(field(w).attributes('aria-valuemin')).toBe('0')
    expect(field(w).attributes('aria-valuemax')).toBe('10')
    expect(field(w).attributes('aria-valuenow')).toBe('5')
    expect(field(w).attributes('inputmode')).toBe('decimal')
  })

  it('sin valor ni límites no declara valuenow, min ni max', () => {
    const w = numberInput()
    expect(field(w).attributes('aria-valuenow')).toBeUndefined()
    expect(field(w).attributes('aria-valuemin')).toBeUndefined()
    expect(field(w).attributes('aria-valuemax')).toBeUndefined()
  })

  it('la etiqueta se asocia al campo', () => {
    const w = numberInput()
    expect(w.find('label').text()).toBe('Cantidad')
    expect(w.find('label').attributes('for')).toBe(field(w).attributes('id'))
  })

  it('los botones circulares usan los iconos plus y minus con etiqueta accesible', () => {
    const w = numberInput()
    expect(buttons(w).map((button) => button.findComponent(NebulaIcon).props('name'))).toEqual(['minus', 'plus'])
    expect(buttons(w).map((button) => button.attributes('aria-label'))).toEqual(['Disminuir', 'Aumentar'])
  })

  it('las etiquetas y avisos salen del diccionario', async () => {
    const w = numberInput({ modelValue: 5, min: 0, max: 10 }, { provide: provideI18n(echoI18n) })
    expect(buttons(w).map((button) => button.attributes('aria-label'))).toEqual(['⟦nebula.numberinput.decrease⟧', '⟦nebula.numberinput.increase⟧'])
    await type(w, 'abc')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.invalid⟧')
    await type(w, '99')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.outOfRange {"min":"0","max":"10"}⟧')
  })

  it('en inglés los botones y el aviso se traducen', async () => {
    const w = numberInput({ modelValue: 5 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(buttons(w).map((button) => button.attributes('aria-label'))).toEqual(['Decrease', 'Increase'])
    await type(w, 'abc')
    expect(w.find('[role=alert]').text()).toBe('Enter a valid number.')
  })

  it('funciona igual con un registro de iconos ampliado', () => {
    registerIcons({ 'extra-prueba': icons.plus })
    const w = numberInput({ modelValue: 1 })
    expect(buttons(w).every((button) => button.find('svg').exists())).toBe(true)
  })
})

describe('NebulaNumberInput camino feliz', () => {
  it('capturar una cantidad con más y menos y con texto', async () => {
    const w = numberInput({ modelValue: 1, min: 0, max: 10 })
    await buttons(w)[1].trigger('click')
    await type(w, '8')
    await buttons(w)[0].trigger('click')
    expect(models(w)).toEqual([2, 8, 7])
    expect(field(w).element.value).toBe('7')
  })
})

describe('NebulaNumberInput enfocar sin escribir', () => {
  it('enfocar y desenfocar con precisión no muta el modelo', async () => {
    const w = numberInput({ modelValue: 1.23456, precision: 2 })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
  })

  it('en solo lectura enfocar, desenfocar y teclear no cambia nada', async () => {
    const w = numberInput({ modelValue: 1.23456, precision: 2, readonly: true })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('1.23')
  })
})

describe('NebulaNumberInput aria-readonly', () => {
  it('en solo lectura declara aria-readonly y si no, no lo declara', () => {
    const on = numberInput({ modelValue: 5, readonly: true })
    expect(on.find('input').attributes('aria-readonly')).toBe('true')
    on.unmount()
    const off = numberInput({ modelValue: 5 })
    expect(off.find('input').attributes('aria-readonly')).toBeUndefined()
  })
})

describe('NebulaNumberInput saltos y precisión', () => {
  it.each([
    [0.07, null, 'PageUp', 0.7],
    [0.14, 1, 'PageUp', 2.4],
    [0.07, null, 'PageDown', -0.7],
  ])('step %s desde %s con %s da %s', async (step, modelValue, pressed, expected) => {
    const w = numberInput({ step, modelValue })
    await field(w).trigger('keydown', { key: pressed })
    expect(models(w)).toEqual([expected])
  })

  it.each([
    [-1, '2'],
    [-30, '2'],
    [Number.NaN, '1.5'],
    [200, '1.5'],
  ])('precision %s se acota y muestra %s', (precision, shown) => {
    const w = numberInput({ precision, modelValue: 1.5 })
    expect(field(w).element.value).toBe(shown)
  })
})
