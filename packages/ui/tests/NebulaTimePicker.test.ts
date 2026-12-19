import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaTimePicker from '../src/components/NebulaTimePicker.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'
import { h } from 'vue'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function picker(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaTimePicker, {
    props: {
      label: 'Hora de entrega',
      modelValue: '',
      'onUpdate:modelValue': (value: unknown) => wrapper?.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const field = (w: VueWrapper) => w.find('input')
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const dialog = () => {
  const element = document.body.querySelector('[role=dialog]')
  return element ? new DOMWrapper(element) : null
}
const option = (list: 'hour' | 'minute', value: number) => new DOMWrapper(document.body.querySelector(`[data-list=${list}][data-value="${value}"]`)!)
const type = async (w: VueWrapper, text: string) => {
  await field(w).setValue(text)
  await field(w).trigger('blur')
}
const flush = async (w: VueWrapper) => {
  await w.vm.$nextTick()
  await w.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('NebulaTimePicker escritura', () => {
  it('escribir 1430 se normaliza a 14:30', async () => {
    const w = picker()
    await type(w, '1430')
    expect(models(w)).toEqual(['14:30'])
    expect(field(w).element.value).toBe('14:30')
  })

  it.each([
    ['930', '09:30'],
    ['9:05', '09:05'],
    ['0000', '00:00'],
    ['2359', '23:59'],
  ])('%j da %s', async (text, expected) => {
    const w = picker()
    await type(w, text)
    expect(models(w)).toEqual([expected])
  })

  it.each(['2561', '24:00', 'abc', '12', '1260', '1:2'])('%j se rechaza y restaura el valor', async (text) => {
    const w = picker({ modelValue: '08:15' })
    await type(w, text)
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('08:15')
  })

  it('vaciar el campo emite vacío una vez', async () => {
    const w = picker({ modelValue: '08:15' })
    await type(w, '')
    expect(models(w)).toEqual([''])
    await type(w, '  ')
    expect(models(w)).toEqual([''])
  })

  it('confirmar el mismo valor no emite', async () => {
    const w = picker({ modelValue: '08:15' })
    await type(w, '815')
    expect(models(w)).toBeUndefined()
  })

  it('una hora fuera de min y max se rechaza', async () => {
    const w = picker({ min: '09:00', max: '17:00' })
    await type(w, '0830')
    await type(w, '1730')
    expect(models(w)).toBeUndefined()
    await type(w, '0900')
    expect(models(w)).toEqual(['09:00'])
  })

  it('Enter confirma lo escrito', async () => {
    const w = picker()
    await field(w).setValue('1015')
    await field(w).trigger('keydown', { key: 'Enter' })
    expect(models(w)).toEqual(['10:15'])
  })

  it('un modelo inválido se muestra vacío', () => {
    expect(field(picker({ modelValue: 'mañana' })).element.value).toBe('')
  })

  it.each([
    ['mx', '14:30', '14:30', 'HH:mm'],
    ['us', '14:30', '02:30 PM', 'hh:mm a. m./p. m.'],
    ['ca', '09:05', '09:05 a.m.', 'hh:mm a. m./p. m.'],
    ['us', '00:00', '12:00 AM', 'hh:mm a. m./p. m.'],
  ])('la región %s muestra %s como %s', (region, modelValue, text, placeholder) => {
    const element = field(picker({ modelValue, region })).element
    expect(element.value).toBe(text)
    expect(element.placeholder).toBe(placeholder)
  })

  it.each([
    ['2:30 p. m.', '14:30'],
    ['02:30 PM', '14:30'],
    ['12:15 am', '00:15'],
    ['12 p.m.', '12:00'],
    ['730a', '07:30'],
  ])('escribir %j en 12 horas emite %s', async (text, value) => {
    const w = picker({ region: 'us' })
    await type(w, text)
    expect(models(w)).toEqual([value])
  })

  it.each(['13:00 pm', '0:15 am', 'pm'])('%j no es una hora y avisa con el ejemplo de 12 horas', async (text) => {
    const w = picker({ region: 'us' })
    await type(w, text)
    expect(models(w) ?? []).toEqual([])
    expect(w.find('[role=alert]').text()).toContain('2:30 p. m.')
  })

  it('las columnas muestran las horas con am y pm en 12 horas', async () => {
    const w = picker({ region: 'us', modelValue: '14:00' })
    await w.find('.tp-open').trigger('click')
    await new Promise((resolve) => setTimeout(resolve))
    const hours = [...document.querySelectorAll('[data-list="hour"]')].map((option) => option.textContent)
    expect(hours).toHaveLength(24)
    expect([hours[0], hours[12], hours[14]]).toEqual(['12 AM', '12 PM', '2 PM'])
  })
})

describe('NebulaTimePicker paso de minutos y avisos', () => {
  it('al escribir se ajusta al paso de minutos más cercano', async () => {
    const w = picker({ minuteStep: 15 })
    await type(w, '1437')
    expect(models(w)).toEqual(['14:30'])
    await type(w, '1453')
    expect(models(w)).toEqual(['14:30', '15:00'])
  })

  it('un texto inválido avisa con icono, texto y aria-invalid y restaura el valor', async () => {
    const w = picker({ modelValue: '08:15' })
    await type(w, '2561')
    expect(models(w)).toBeUndefined()
    expect(field(w).element.value).toBe('08:15')
    const alert = w.find('[role=alert]')
    expect(alert.text()).toBe('Escribe una hora válida, por ejemplo 14:30.')
    expect(alert.findComponent(NebulaIcon).props('name')).toBe('error')
    expect(field(w).attributes('aria-invalid')).toBe('true')
    expect(field(w).attributes('aria-describedby')).toBe(alert.attributes('id'))
    expect(alert.attributes('id')).toMatch(/\S/)
    expect(w.classes()).toContain('is-error')
  })

  it('una hora fuera del rango avisa del rango', async () => {
    const w = picker({ min: '09:00', max: '17:00' })
    await type(w, '0830')
    expect(w.find('[role=alert]').text()).toBe('La hora está fuera del rango permitido.')
    expect(models(w)).toBeUndefined()
  })

  it('el ajuste al paso que sale del rango también avisa', async () => {
    const w = picker({ min: '09:00', max: '14:20', minuteStep: 30 })
    await type(w, '1435')
    expect(models(w)).toBeUndefined()
    expect(w.find('[role=alert]').exists()).toBe(true)
  })

  it('escribir de nuevo, vaciar o confirmar un valor válido quita el aviso', async () => {
    const w = picker({ modelValue: '08:15' })
    await type(w, '2561')
    await field(w).setValue('1')
    expect(w.find('[role=alert]').exists()).toBe(false)
    await type(w, '2561')
    await type(w, '')
    expect(w.find('[role=alert]').exists()).toBe(false)
    await type(w, '2561')
    await type(w, '0900')
    expect(w.find('[role=alert]').exists()).toBe(false)
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
  })

  it('elegir en la superficie quita el aviso', async () => {
    const w = picker()
    await type(w, '2561')
    await w.find('.tp-open').trigger('click')
    await flush(w)
    await option('hour', 9).trigger('click')
    option('hour', 9).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await flush(w)
    expect(w.find('[role=alert]').exists()).toBe(false)
  })

  it('los avisos salen del diccionario', async () => {
    const w = picker({ modelValue: '08:15' }, { provide: provideI18n(echoI18n) })
    await type(w, 'xx')
    expect(w.find('[role=alert]').text()).toBe('⟦nebula.timepicker.invalid⟧')
  })

  it('sin aviso no declara aria-invalid ni aria-describedby', () => {
    const w = picker()
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
    expect(field(w).attributes('aria-describedby')).toBeUndefined()
  })

  it('el campo apunta a la superficie abierta con aria-controls', async () => {
    const w = picker()
    expect(field(w).attributes('aria-controls')).toBeUndefined()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(field(w).attributes('aria-controls')).toBe(dialog()!.attributes('id'))
  })
})

describe('NebulaTimePicker valor fuera del paso y apertura repetida', () => {
  it('al abrir con 10:07 y paso 15 la superficie parte de 10:00 y la trampa de Tab no omite los minutos', async () => {
    const w = picker({ modelValue: '10:07', minuteStep: 15 })
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(option('hour', 10).attributes('aria-selected')).toBe('true')
    expect(option('minute', 0).attributes('aria-selected')).toBe('true')
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    dialog()!.element.dispatchEvent(tab)
    expect(document.activeElement?.getAttribute('data-list')).toBe('minute')
  })

  it('un ArrowDown con la superficie abierta no reinicia la selección', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    await option('hour', 9).trigger('click')
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(option('hour', 9).attributes('aria-selected')).toBe('true')
  })
})

describe('NebulaTimePicker superficie', () => {
  it('abrir, elegir 14 y 30 y confirmar con Enter emite 14:30 y cierra', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(dialog()).not.toBeNull()
    expect(field(w).attributes('aria-expanded')).toBe('true')
    await option('hour', 14).trigger('click')
    await option('minute', 30).trigger('click')
    option('minute', 30).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await flush(w)
    expect(models(w)).toEqual(['14:30'])
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(field(w).element)
  })

  it('elegir solo la hora y confirmar usa minutos en cero', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    await option('hour', 9).trigger('click')
    option('hour', 9).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await flush(w)
    expect(models(w)).toEqual(['09:00'])
  })

  it('confirmar sin elegir nada no emite pero cierra', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    document.body.querySelector('[role=option][tabindex="0"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await flush(w)
    expect(models(w)).toBeUndefined()
    expect(dialog()).toBeNull()
  })

  it('ArrowDown en el campo abre y Escape cierra devolviendo el foco', async () => {
    const w = picker({ modelValue: '10:00' })
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).not.toBeNull()
    expect(document.activeElement?.getAttribute('data-list')).toBe('hour')
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    dialog()!.element.dispatchEvent(event)
    await flush(w)
    expect(event.defaultPrevented).toBe(true)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(field(w).element)
  })

  it('el botón abre y vuelve a cerrar', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(dialog()).toBeNull()
  })

  it('Tab recorre horas y minutos y da la vuelta', async () => {
    const w = picker({ modelValue: '10:20' })
    await w.find('.tp-open').trigger('click')
    await flush(w)
    const tab = (shiftKey = false) => {
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
      dialog()!.element.dispatchEvent(event)
      return event
    }
    expect(document.activeElement?.getAttribute('data-list')).toBe('hour')
    const first = tab()
    expect(first.defaultPrevented).toBe(true)
    expect(document.activeElement?.getAttribute('data-list')).toBe('minute')
    tab()
    expect(document.activeElement?.getAttribute('data-list')).toBe('hour')
    tab(true)
    expect(document.activeElement?.getAttribute('data-list')).toBe('minute')
  })

  it('un clic fuera cierra sin cambiar el valor', async () => {
    const w = picker({ modelValue: '10:00' })
    await w.find('.tp-open').trigger('click')
    await flush(w)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flush(w)
    expect(dialog()).toBeNull()
    expect(models(w)).toBeUndefined()
  })

  it('deshabilitado no abre ni deja escribir', async () => {
    const w = picker({ disabled: true })
    await w.find('.tp-open').trigger('click')
    await field(w).trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).toBeNull()
    expect(field(w).attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('el paso de minutos llega a la superficie', async () => {
    const w = picker({ minuteStep: 15 })
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(document.body.querySelectorAll('[data-list=minute]')).toHaveLength(4)
  })

  it('la superficie es un diálogo con nombre del diccionario', async () => {
    const w = picker({}, { provide: provideI18n(echoI18n) })
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(dialog()!.attributes('aria-label')).toBe('⟦nebula.timepicker.dialog⟧')
  })
})

describe('NebulaTimePicker estructura y textos', () => {
  it('es un combobox con diálogo, etiqueta asociada e icono de reloj', () => {
    const w = picker()
    expect(field(w).attributes('role')).toBe('combobox')
    expect(field(w).attributes('aria-haspopup')).toBe('dialog')
    expect(field(w).attributes('aria-expanded')).toBe('false')
    expect(w.find('label').attributes('for')).toBe(field(w).attributes('id'))
    expect(w.find('.tp-open').findComponent(NebulaIcon).props('name')).toBe('clock')
  })

  it('los textos salen del diccionario y en inglés se traducen', () => {
    const echo = picker({}, { provide: provideI18n(echoI18n) })
    expect(field(echo).attributes('placeholder')).toBe('⟦nebula.timepicker.placeholder⟧')
    expect(echo.find('.tp-open').attributes('aria-label')).toBe('⟦nebula.timepicker.open⟧')
    echo.unmount()
    const en = picker({}, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(en.find('.tp-open').attributes('aria-label')).toBe('Open time picker')
  })
})

describe('NebulaTimePicker camino feliz', () => {
  it('capturar la hora escribiendo', async () => {
    const w = picker()
    await type(w, '1430')
    expect(field(w).element.value).toBe('14:30')
  })
})

describe('NebulaTimePicker alternar con el botón', () => {
  it('pulsar el botón con la superficie abierta la cierra y no la reabre', async () => {
    const w = picker()
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(dialog()).not.toBeNull()
    w.find('.tp-open').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await w.find('.tp-open').trigger('click')
    await flush(w)
    expect(dialog()).toBeNull()
  })
})

describe('NebulaTimePicker dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() => h(NebulaTimePicker, { label: 'Hora' }))
    node('.tp-open')!.click()
    await flushPromises()
    expect(levelOf(node('.n-picker-pop')!)).toBeGreaterThan(dialogLevel())
    await escape()
    expect(node('.n-picker-pop')).toBeNull()
    expect(open.value).toBe(true)
    await escape()
    expect(open.value).toBe(false)
    view.unmount()
  })
})
