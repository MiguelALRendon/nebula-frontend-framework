import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaPercentInput from '../src/components/NebulaPercentInput.vue'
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

function percent(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaPercentInput, {
    props: {
      label: 'Descuento',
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

describe('NebulaPercentInput adversarial', () => {
  it('escribir 150 con máximo 100 emite 100 y avisa del rango', async () => {
    const w = percent({ modelValue: 10 })
    await type(w, '150')
    expect(models(w)).toEqual([100])
    expect(w.find('[role=alert]').text()).toBe('El valor debe estar entre 0% y 100%.')
  })

  it('escribir un negativo con mínimo 0 emite 0', async () => {
    const w = percent({ modelValue: 10 })
    await type(w, '-5')
    expect(models(w)).toEqual([0])
  })

  it('el valor exacto en el límite no avisa', async () => {
    const w = percent({ modelValue: 10 })
    await type(w, '100')
    expect(models(w)).toEqual([100])
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it.each(['abc', '1e2', '50%', '1.234,5'])('%j se rechaza y conserva el valor', async (text) => {
    const w = percent({ modelValue: 10 })
    await type(w, text)
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('10')
    expect(w.find('[role=alert]').text()).toBe('Escribe un número válido.')
  })

  it('ArrowUp en el máximo no se pasa y ArrowDown en el mínimo tampoco', async () => {
    const top = percent({ modelValue: 100 })
    await field(top).trigger('keydown', { key: 'ArrowUp' })
    expect(models(top)).toBeUndefined()
    top.unmount()
    const bottom = percent({ modelValue: 0 })
    await field(bottom).trigger('keydown', { key: 'ArrowDown' })
    expect(models(bottom)).toBeUndefined()
  })

  it('con paso 0 o negativo avanza de uno en uno', async () => {
    const w = percent({ modelValue: 10, step: 0 })
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toEqual([11])
  })

  it('con los límites invertidos se colapsa al mínimo', async () => {
    const w = percent({ modelValue: 10, min: 50, max: 20 })
    await type(w, '30')
    expect(models(w)).toEqual([50])
  })

  it('vacío emite null', async () => {
    const w = percent({ modelValue: 10 })
    await type(w, '')
    expect(models(w)).toEqual([null])
  })

  it('deshabilitado bloquea el campo y el teclado', async () => {
    const w = percent({ modelValue: 10, disabled: true })
    expect(field(w).attributes('disabled')).toBeDefined()
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toBeUndefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('un error por propiedad se muestra con icono y se asocia al campo junto con el sufijo', () => {
    const w = percent({ error: 'Descuento no permitido' })
    expect(w.find('[role=alert]').text()).toBe('Descuento no permitido')
    expect(w.find('[role=alert]').findComponent(NebulaIcon).props('name')).toBe('error')
    const ids = field(w).attributes('aria-describedby')!.split(' ')
    expect(ids).toContain(w.find('[role=alert]').attributes('id'))
    expect(ids).toContain(w.find('.pi-suffix').attributes('id'))
  })
})

describe('NebulaPercentInput paso y formato', () => {
  it('con paso 0.5 desde 10 las flechas dan 10.5 y 10', async () => {
    const w = percent({ modelValue: 10, step: 0.5 })
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    await w.vm.$nextTick()
    expect(models(w)).toEqual([10.5])
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    expect(models(w)).toEqual([10.5, 10])
  })

  it('el paso por defecto es 1', async () => {
    const w = percent({ modelValue: 10 })
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toEqual([11])
  })

  it('el valor se expresa en unidades de porcentaje', async () => {
    const w = percent()
    await type(w, '12.5')
    expect(models(w)).toEqual([12.5])
    expect(field(w).element.value).toBe('12.5')
  })

  it.each([
    ['mx', '12.5'],
    ['us', '12.5'],
    ['test-de', '12,5'],
  ])('la región %s muestra 12.5 como %s', (region, text) => {
    expect(field(percent({ region, modelValue: 12.5 })).element.value).toBe(text)
  })

  it('la precisión redondea lo tecleado', async () => {
    const w = percent({ precision: 1 })
    await type(w, '12.34')
    expect(models(w)).toEqual([12.3])
  })

  it('el sufijo % se ve fuera del texto editable', () => {
    const w = percent({ modelValue: 12 })
    expect(w.find('.pi-suffix').text()).toBe('%')
    expect(field(w).element.value).toBe('12')
    expect(w.find('.pi-suffix').element.closest('input')).toBeNull()
  })

  it('el campo es decimal, tabular a la derecha y con etiqueta asociada', () => {
    const w = percent()
    expect(field(w).attributes('inputmode')).toBe('decimal')
    expect(field(w).classes()).toContain('n-num')
    expect(w.find('label').attributes('for')).toBe(field(w).attributes('id'))
  })

  it('la ayuda se muestra sin error', () => {
    const w = percent({ hint: 'Sobre el subtotal' })
    expect(w.find('.pi-hint').text()).toBe('Sobre el subtotal')
  })

  it('sin aviso solo describe el sufijo', () => {
    const w = percent()
    expect(field(w).attributes('aria-describedby')).toBe(w.find('.pi-suffix').attributes('id'))
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
  })
})

describe('NebulaPercentInput textos', () => {
  it('los avisos salen del diccionario', async () => {
    const w = percent({ modelValue: 5 }, { provide: provideI18n(echoI18n) })
    await type(w, 'x')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.invalid⟧')
    await type(w, '500')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.numeric.outOfRange {"min":"0%","max":"100%"}⟧')
  })

  it('con un solo límite el aviso nombra ese límite en inglés', async () => {
    const w = percent({ modelValue: 5, max: Number.NaN, min: 2 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await type(w, '1')
    expect(w.find('[role=alert]').text()).toBe('The minimum value is 2%.')
  })
})

describe('NebulaPercentInput camino feliz', () => {
  it('capturar un porcentaje acotado', async () => {
    const w = percent({ modelValue: 10 })
    await type(w, '45')
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    expect(models(w)).toEqual([45, 46])
  })
})

describe('NebulaPercentInput spinbutton, solo lectura y foco', () => {
  it('se declara como spinbutton con límites y valor', () => {
    const w = percent({ modelValue: 12, min: 0, max: 50 })
    expect(field(w).attributes('role')).toBe('spinbutton')
    expect(field(w).attributes('aria-valuemin')).toBe('0')
    expect(field(w).attributes('aria-valuemax')).toBe('50')
    expect(field(w).attributes('aria-valuenow')).toBe('12')
  })

  it('enfocar y desenfocar sin escribir no muta el modelo', async () => {
    const w = percent({ modelValue: 1.23456 })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
  })

  it('en solo lectura no se edita ni responde a las flechas', async () => {
    const w = percent({ modelValue: 10, readonly: true })
    expect(field(w).attributes('readonly')).toBeDefined()
    await field(w).trigger('keydown', { key: 'ArrowUp' })
    await field(w).trigger('focus')
    await field(w).trigger('blur')
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaPercentInput aria-readonly', () => {
  it('en solo lectura declara aria-readonly y si no, no lo declara', () => {
    const on = percent({ modelValue: 5, readonly: true })
    expect(on.find('input').attributes('aria-readonly')).toBe('true')
    on.unmount()
    const off = percent({ modelValue: 5 })
    expect(off.find('input').attributes('aria-readonly')).toBeUndefined()
  })
})
