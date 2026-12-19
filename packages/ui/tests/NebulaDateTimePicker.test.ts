import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaDateTimePicker from '../src/components/NebulaDateTimePicker.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function picker(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaDateTimePicker, {
    props: {
      label: 'Entrega programada',
      modelValue: '',
      today: '2026-03-10',
      region: 'mx',
      'onUpdate:modelValue': (value: unknown) => wrapper?.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const dialog = () => {
  const element = document.body.querySelector('[role=dialog]')
  return element ? new DOMWrapper(element) : null
}
const day = (iso: string) => new DOMWrapper(document.body.querySelector(`[data-iso="${iso}"]`)!)
const opt = (list: 'hour' | 'minute', value: number) => new DOMWrapper(document.body.querySelector(`[data-list=${list}][data-value="${value}"]`)!)
const flush = async (w: VueWrapper) => {
  await w.vm.$nextTick()
  await w.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const open = async (w: VueWrapper) => {
  await w.find('button.dt-field').trigger('click')
  await flush(w)
}

describe('NebulaDateTimePicker selección', () => {
  it('elegir el día 15 y las 09:30 emite la fecha y hora en una sola superficie', async () => {
    const w = picker()
    await open(w)
    expect(document.body.querySelectorAll('[role=dialog]')).toHaveLength(1)
    expect(dialog()!.find('[role=grid]').exists()).toBe(true)
    expect(dialog()!.findAll('[role=listbox]')).toHaveLength(2)
    await day('2026-03-15').trigger('click')
    expect(models(w)).toBeUndefined()
    await opt('hour', 9).trigger('click')
    expect(models(w)).toEqual(['2026-03-15T09:00'])
    await opt('minute', 30).trigger('click')
    await flush(w)
    expect(models(w)).toEqual(['2026-03-15T09:00', '2026-03-15T09:30'])
  })

  it('solo la fecha no emite', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-15').trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('solo la hora no emite', async () => {
    const w = picker()
    await open(w)
    await opt('hour', 9).trigger('click')
    await opt('minute', 30).trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('elegir el minuto antes que la hora usa hora cero al tener fecha', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-15').trigger('click')
    await opt('minute', 45).trigger('click')
    expect(models(w)).toEqual(['2026-03-15T00:45'])
  })

  it('cambiar solo el día conserva la hora', async () => {
    const w = picker({ modelValue: '2026-03-15T09:30' })
    await open(w)
    await day('2026-03-20').trigger('click')
    expect(models(w)).toEqual(['2026-03-20T09:30'])
  })

  it('elegir el mismo valor no vuelve a emitir', async () => {
    const w = picker({ modelValue: '2026-03-15T09:30' })
    await open(w)
    await day('2026-03-15').trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('un día fuera de min y max no se elige', async () => {
    const w = picker({ modelValue: '2026-03-15T09:30', min: '2026-03-10T00:00', max: '2026-03-20T23:59' })
    await open(w)
    await day('2026-03-09').trigger('click')
    await day('2026-03-21').trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('en el día del mínimo las horas anteriores se bloquean y en otro día no', async () => {
    const w = picker({ modelValue: '2026-03-15T10:00', min: '2026-03-15T09:00', max: '2026-03-20T17:30' })
    await open(w)
    expect(opt('hour', 8).attributes('aria-disabled')).toBe('true')
    expect(opt('hour', 9).attributes('aria-disabled')).toBeUndefined()
    await day('2026-03-16').trigger('click')
    await flush(w)
    expect(opt('hour', 8).attributes('aria-disabled')).toBeUndefined()
    await day('2026-03-20').trigger('click')
    await flush(w)
    expect(opt('hour', 18).attributes('aria-disabled')).toBe('true')
  })

  it('el paso de minutos llega a las listas', async () => {
    const w = picker({ minuteStep: 30 })
    await open(w)
    expect(document.body.querySelectorAll('[data-list=minute]')).toHaveLength(2)
  })

  it('un valor inválido abre en el mes de hoy sin marcar nada', async () => {
    const w = picker({ modelValue: 'hoy 9am' })
    await open(w)
    expect(day('2026-03-10').attributes('aria-current')).toBe('date')
    expect(document.body.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
  })

  it('un valor con hora fuera de formato se muestra vacío', () => {
    expect(picker({ modelValue: '2026-03-15T25:00' }).find('.dt-value').classes()).toContain('is-empty')
  })

  it('abrir con un valor lo marca en fecha y hora', async () => {
    const w = picker({ modelValue: '2026-03-15T09:30' })
    await open(w)
    expect(day('2026-03-15').attributes('aria-selected')).toBe('true')
    expect(opt('hour', 9).attributes('aria-selected')).toBe('true')
    expect(opt('minute', 30).attributes('aria-selected')).toBe('true')
  })
})

describe('NebulaDateTimePicker límites de fecha y hora', () => {
  it('con hora previa 08:00 y mínimo 09:00 elegir el día del mínimo emite 09:00 y nunca menos', async () => {
    const w = picker({ modelValue: '2026-03-15T08:00', min: '2026-03-10T09:00' })
    await open(w)
    await day('2026-03-10').trigger('click')
    expect(models(w)).toEqual(['2026-03-10T09:00'])
    expect(opt('hour', 9).attributes('aria-selected')).toBe('true')
  })

  it('con hora previa 18:00 y máximo 17:30 elegir el día del máximo emite 17:30', async () => {
    const w = picker({ modelValue: '2026-03-15T18:00', max: '2026-03-20T17:30' })
    await open(w)
    await day('2026-03-20').trigger('click')
    expect(models(w)).toEqual(['2026-03-20T17:30'])
  })

  it('elegir una hora bloqueada por teclado o clic en el día del mínimo no emite menos que el mínimo', async () => {
    const w = picker({ modelValue: '2026-03-10T10:00', min: '2026-03-10T09:00' })
    await open(w)
    await opt('hour', 8).trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('nunca emite un valor fuera de los límites', async () => {
    const w = picker({ modelValue: '2026-03-15T08:00', min: '2026-03-10T09:00', max: '2026-03-20T17:30' })
    await open(w)
    for (const iso of ['2026-03-10', '2026-03-20', '2026-03-12']) await day(iso).trigger('click')
    for (const value of models(w) ?? []) {
      expect(String(value) >= '2026-03-10T09:00').toBe(true)
      expect(String(value) <= '2026-03-20T17:30').toBe(true)
    }
  })

  it('con min mayor que max no emite nada', async () => {
    const w = picker({ modelValue: '2026-03-15T10:00', min: '2026-03-20T10:00', max: '2026-03-10T10:00' })
    await open(w)
    await opt('minute', 5).trigger('click')
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaDateTimePicker paso de minutos y apertura repetida', () => {
  it('con el modelo en 10:07 y paso 15 abre en 10:00 y al elegir un día emite 10:00', async () => {
    const w = picker({ modelValue: '2026-03-15T10:07', minuteStep: 15 })
    await open(w)
    expect(opt('minute', 0).attributes('aria-selected')).toBe('true')
    await day('2026-03-16').trigger('click')
    expect(models(w)).toEqual(['2026-03-16T10:00'])
  })

  it('el valor emitido siempre cae en el paso aunque se elija una hora en el día del mínimo', async () => {
    const w = picker({ modelValue: '2026-03-15T08:07', minuteStep: 15, min: '2026-03-10T09:00' })
    await open(w)
    await day('2026-03-10').trigger('click')
    expect(models(w)).toEqual(['2026-03-10T09:00'])
  })

  it('un ArrowDown con la superficie abierta no reinicia la fecha elegida', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-18').trigger('click')
    await w.find('button.dt-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(day('2026-03-18').attributes('aria-selected')).toBe('true')
  })
})

describe('NebulaDateTimePicker superficie', () => {
  it('Escape cierra y devuelve el foco al campo', async () => {
    const w = picker()
    await open(w)
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    dialog()!.element.dispatchEvent(event)
    await flush(w)
    expect(event.defaultPrevented).toBe(true)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(w.find('button.dt-field').element)
  })

  it('otras teclas no cierran', async () => {
    const w = picker()
    await open(w)
    dialog()!.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
    await flush(w)
    expect(dialog()).not.toBeNull()
  })

  it('Enter sobre una opción de hora confirma y cierra', async () => {
    const w = picker({ modelValue: '2026-03-15T09:30' })
    await open(w)
    opt('hour', 9).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await flush(w)
    expect(dialog()).toBeNull()
  })

  it('ArrowDown abre, un clic fuera cierra y deshabilitado no abre', async () => {
    const w = picker()
    await w.find('button.dt-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).not.toBeNull()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flush(w)
    expect(dialog()).toBeNull()
    w.unmount()
    const off = picker({ disabled: true })
    await open(off)
    expect(dialog()).toBeNull()
    expect(off.classes()).toContain('is-disabled')
  })

  it('el botón abre y vuelve a cerrar', async () => {
    const w = picker()
    await open(w)
    await open(w)
    expect(dialog()).toBeNull()
  })
})

describe('NebulaDateTimePicker formato regional y textos', () => {
  it('muestra fecha larga y hora de 24 horas', () => {
    const text = picker({ modelValue: '2026-03-15T14:30' }).find('.dt-value').text()
    expect(text).toContain('15')
    expect(text.toLowerCase()).toContain('marzo')
    expect(text).toContain('14:30')
  })

  it('con el diccionario inglés los nombres salen en inglés', () => {
    const text = picker({ modelValue: '2026-03-15T14:30', region: 'us' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
      .find('.dt-value')
      .text()
    expect(text.toLowerCase()).toContain('march')
    expect(text).toContain('02:30 PM')
  })

  it('en Estados Unidos la semana empieza en domingo', async () => {
    const w = picker({ region: 'us' })
    await open(w)
    expect(document.body.querySelectorAll('[role=columnheader]')[0].textContent).toBe('D')
    w.unmount()
    const mx = picker({ region: 'mx' })
    await open(mx)
    expect(document.body.querySelectorAll('[role=columnheader]')[0].textContent).toBe('L')
  })

  it('los textos salen del diccionario', async () => {
    const w = picker({}, { provide: provideI18n(echoI18n) })
    expect(w.find('.dt-value').text()).toBe('⟦nebula.datetimepicker.placeholder⟧')
    await open(w)
    expect(dialog()!.attributes('aria-label')).toBe('⟦nebula.datetimepicker.dialog⟧')
  })

  it('es un combobox con diálogo e icono y el valor usa cifras tabulares', () => {
    const w = picker()
    const button = w.find('button.dt-field')
    expect(button.attributes('role')).toBe('combobox')
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(w.findComponent(NebulaIcon).props('name')).toBe('calendar-clock')
    expect(w.find('.dt-value').classes()).toContain('n-num')
    expect(button.attributes('aria-labelledby')).toContain(w.find('.dt-label').attributes('id'))
  })
})

describe('NebulaDateTimePicker camino feliz', () => {
  it('programar una entrega con fecha y hora', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-18').trigger('click')
    await opt('hour', 16).trigger('click')
    await opt('minute', 15).trigger('click')
    await flush(w)
    expect(models(w)!.slice(-1)).toEqual(['2026-03-18T16:15'])
    expect(w.find('.dt-value').text()).toContain('16:15')
  })
})

describe('NebulaDateTimePicker foco y aria-controls', () => {
  it('el campo apunta a su superficie con aria-controls solo mientras está abierta', async () => {
    const w = picker()
    expect(w.find('button.dt-field').attributes('aria-controls')).toBeUndefined()
    await w.find('button.dt-field').trigger('click')
    await flush(w)
    expect(w.find('button.dt-field').attributes('aria-controls')).toBe(dialog()!.attributes('id'))
    expect(dialog()!.attributes('id')).toMatch(/\S/)
  })

  it('con Tab el foco sale de la superficie y la cierra sin robar el foco', async () => {
    const w = picker()
    const outside = document.createElement('button')
    document.body.append(outside)
    await w.find('button.dt-field').trigger('click')
    await flush(w)
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await flush(w)
    expect(dialog()).toBeNull()
    expect(document.activeElement).not.toBe(w.find('button.dt-field').element)
    outside.remove()
  })

  it('el foco que se mueve dentro de la superficie no la cierra', async () => {
    const w = picker()
    await w.find('button.dt-field').trigger('click')
    await flush(w)
    const inner = dialog()!.element.querySelector('button') as HTMLElement
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: inner }))
    await flush(w)
    expect(dialog()).not.toBeNull()
  })
})
