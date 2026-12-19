import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaCurrencyInput from '../src/components/NebulaCurrencyInput.vue'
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

function currency(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaCurrencyInput, {
    props: {
      label: 'Importe',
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
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const type = async (w: VueWrapper, text: string) => {
  await field(w).trigger('focus')
  await field(w).setValue(text)
  await field(w).trigger('blur')
}

describe('NebulaCurrencyInput adversarial', () => {
  it.each(['abc', '1e9', '1.234,5', '€5', '1,2,3'])('%j se rechaza, avisa y conserva el valor', async (text) => {
    const w = currency({ modelValue: 100 })
    await type(w, text)
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('$100.00')
    expect(w.find('[role=alert]').text()).toBe('Escribe un número válido.')
    expect(field(w).attributes('aria-invalid')).toBe('true')
  })

  it('con allowNegative en falso el signo se descarta', async () => {
    const w = currency({ allowNegative: false })
    await type(w, '-50')
    expect(models(w)).toEqual([50])
    expect(field(w).element.value).toBe('$50.00')
  })

  it('con allowNegative en falso un mínimo negativo no deja pasar negativos', async () => {
    const w = currency({ allowNegative: false, min: -100, modelValue: 10 })
    await type(w, '-7')
    expect(models(w)).toEqual([7])
  })

  it('con allowNegative por defecto el negativo se conserva con signo', async () => {
    const w = currency()
    await type(w, '-1234.5')
    expect(models(w)).toEqual([-1234.5])
    expect(field(w).element.value).toBe('-$1,234.50')
  })

  it('un importe fuera de los límites se recorta y avisa con el rango formateado como moneda', async () => {
    const w = currency({ min: 0, max: 1000, modelValue: 10 })
    await type(w, '5000')
    expect(models(w)).toEqual([1000])
    expect(w.find('[role=alert]').text()).toBe('El valor debe estar entre $0.00 y $1,000.00.')
  })

  it('tecleado con más decimales que la moneda se redondea', async () => {
    const w = currency()
    await type(w, '10.999')
    expect(models(w)).toEqual([11])
  })

  it('vacío emite null y deja el campo vacío', async () => {
    const w = currency({ modelValue: 10 })
    await type(w, '')
    expect(models(w)).toEqual([null])
    expect(field(w).element.value).toBe('')
  })

  it('una moneda inválida cae a la de la región', () => {
    expect(field(currency({ currency: 'NOEXISTE', modelValue: 5 })).element.value).toBe('$5.00')
  })

  it('deshabilitado bloquea el campo y el teclado', async () => {
    const w = currency({ modelValue: 5, disabled: true })
    expect(field(w).attributes('disabled')).toBeDefined()
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toBeUndefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('un error recibido por propiedad se muestra con icono', () => {
    const w = currency({ error: 'Importe no autorizado' })
    expect(w.find('[role=alert]').text()).toBe('Importe no autorizado')
    expect(w.find('[role=alert]').findComponent(NebulaIcon).props('name')).toBe('error')
    expect(field(w).attributes('aria-describedby')).toBe(w.find('[role=alert]').attributes('id'))
  })

  it('sin aviso no declara aria-invalid ni aria-describedby', () => {
    const w = currency({ modelValue: 5 })
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
    expect(field(w).attributes('aria-describedby')).toBeUndefined()
  })
})

describe('NebulaCurrencyInput formato regional', () => {
  it('-1234.5 en MXN con formato de México muestra -$1,234.50', () => {
    expect(field(currency({ modelValue: -1234.5 })).element.value).toBe('-$1,234.50')
  })

  it.each([
    ['mx', '$1,234.50'],
    ['us', '$1,234.50'],
    ['ca', '$1,234.50'],
    ['test-de', '1.234,50 €'],
  ])('la región %s muestra 1234.5 como %s', (region, text) => {
    expect(field(currency({ region, modelValue: 1234.5 })).element.value).toBe(text)
  })

  it('la moneda por defecto cambia con la región y no es MXN fijo', () => {
    expect(field(currency({ region: 'test-de', modelValue: 1 })).element.value).toContain('€')
    expect(field(currency({ region: 'us', modelValue: 1 })).element.value).not.toContain('MX')
  })

  it('una moneda explícita se respeta aunque la región sea otra', () => {
    expect(field(currency({ currency: 'USD', modelValue: 1234.5 })).element.value).toBe('USD 1,234.50')
  })

  it('en la región alemana se acepta 1.234,5 y se rechaza 1,234.5', async () => {
    const w = currency({ region: 'test-de' })
    await type(w, '1.234,5')
    expect(models(w)).toEqual([1234.5])
    await type(w, '1,234.5')
    expect(w.find('[role=alert]').text()).toBe('Escribe un número válido.')
  })

  it('al enfocar edita el número sin símbolo ni separador de miles y al salir reformatea', async () => {
    const w = currency({ modelValue: -1234.5 })
    await field(w).trigger('focus')
    expect(field(w).element.value).toBe('-1234.5')
    await field(w).setValue('2500')
    await field(w).trigger('blur')
    expect(models(w)).toEqual([2500])
    expect(field(w).element.value).toBe('$2,500.00')
  })

  it('acepta el texto pegado con símbolo y separadores', async () => {
    const w = currency()
    await type(w, '$ 1,234,567.89')
    expect(models(w)).toEqual([1234567.89])
  })
})

describe('NebulaCurrencyInput estructura y textos', () => {
  it('es un campo de texto decimal con cifras tabulares a la derecha y etiqueta asociada', () => {
    const w = currency()
    expect(field(w).attributes('type')).toBe('text')
    expect(field(w).attributes('inputmode')).toBe('decimal')
    expect(field(w).classes()).toContain('n-num')
    expect(w.find('label').attributes('for')).toBe(field(w).attributes('id'))
    expect(w.find('label').text()).toBe('Importe')
  })

  it('ArrowUp y ArrowDown suman y restan una unidad', async () => {
    const w = currency({ modelValue: 10 })
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    await w.vm.$nextTick()
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    expect(models(w)).toEqual([11, 10])
  })

  it('la ayuda se muestra y se asocia al campo', () => {
    const w = currency({ hint: 'Con IVA' })
    expect(w.find('.ci-hint').text()).toBe('Con IVA')
    expect(field(w).attributes('aria-describedby')).toBe(w.find('.ci-hint').attributes('id'))
  })

  it('el aviso de formato sale del diccionario y de la configuración regional', async () => {
    const w = currency({ min: 0, max: 10 }, { provide: provideI18n(echoI18n) })
    await type(w, 'abc')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.invalid⟧')
    await type(w, '99')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.outOfRange {"min":"$0.00","max":"$10.00"}⟧')
  })

  it('en inglés el aviso de formato se traduce', async () => {
    const w = currency({}, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await type(w, 'abc')
    expect(w.find('[role=alert]').text()).toBe('Enter a valid number.')
  })
})

describe('NebulaCurrencyInput camino feliz', () => {
  it('capturar un importe con separadores', async () => {
    const w = currency()
    await type(w, '1,234.5')
    expect(models(w)).toEqual([1234.5])
    expect(field(w).element.value).toBe('$1,234.50')
  })
})

describe('NebulaCurrencyInput spinbutton, solo lectura y foco', () => {
  it('se declara como spinbutton con límites y valor', () => {
    const w = currency({ modelValue: 12, min: 0, max: 50 })
    expect(field(w).attributes('role')).toBe('spinbutton')
    expect(field(w).attributes('aria-valuemin')).toBe('0')
    expect(field(w).attributes('aria-valuemax')).toBe('50')
    expect(field(w).attributes('aria-valuenow')).toBe('12')
  })

  it('enfocar y desenfocar sin escribir no muta el modelo', async () => {
    const w = currency({ modelValue: 1.23456 })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
  })

  it('en solo lectura no se edita ni responde a las flechas', async () => {
    const w = currency({ modelValue: 10, readonly: true })
    expect(field(w).attributes('readonly')).toBeDefined()
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaCurrencyInput aria-readonly', () => {
  it('en solo lectura declara aria-readonly y si no, no lo declara', () => {
    const on = currency({ modelValue: 5, readonly: true })
    expect(on.find('input').attributes('aria-readonly')).toBe('true')
    on.unmount()
    const off = currency({ modelValue: 5 })
    expect(off.find('input').attributes('aria-readonly')).toBeUndefined()
  })
})
