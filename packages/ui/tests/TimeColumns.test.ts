import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import TimeColumns from '../src/components/internal/TimeColumns.vue'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function columns(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(TimeColumns, { props: { hour: null, minute: null, ...props }, global, attachTo: document.body })
  return wrapper
}
const hours = (w: VueWrapper) => w.findAll('[data-list=hour]')
const minutes = (w: VueWrapper) => w.findAll('[data-list=minute]')
const press = async (w: VueWrapper, list: 'hour' | 'minute', value: number, name: string) => {
  const target = w.find(`[data-list=${list}][data-value="${value}"]`)
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  target.element.dispatchEvent(event)
  await w.vm.$nextTick()
  return event
}

describe('TimeColumns estructura', () => {
  it('24 horas y 60 minutos con paso 1 y dos listbox con nombre del diccionario', () => {
    const w = columns({}, { provide: provideI18n(echoI18n) })
    expect(hours(w)).toHaveLength(24)
    expect(minutes(w)).toHaveLength(60)
    expect(w.findAll('[role=listbox]').map((list) => list.attributes('aria-label'))).toEqual(['⟦nebula.timepicker.hours⟧', '⟦nebula.timepicker.minutes⟧'])
    expect(hours(w)[5].text()).toBe('05')
    expect(hours(w)[5].attributes('role')).toBe('option')
  })

  it('el paso de minutos reduce la lista y uno inválido vuelve a 1', () => {
    expect(minutes(columns({ minuteStep: 15 }))).toHaveLength(4)
    wrapper!.unmount()
    expect(minutes(columns({ minuteStep: 0 }))).toHaveLength(60)
  })

  it('marca como seleccionado solo lo elegido', () => {
    const w = columns({ hour: 14, minute: 30 })
    expect(w.findAll('[aria-selected=true]').map((option) => option.text())).toEqual(['14', '30'])
  })

  it('sin selección la parada de tabulación es la primera opción', () => {
    const w = columns()
    expect(w.findAll('[tabindex="0"]').map((option) => option.text())).toEqual(['00', '00'])
  })

  it('con selección la parada es la elegida', () => {
    const w = columns({ hour: 14, minute: 30 })
    expect(w.findAll('[tabindex="0"]').map((option) => option.text())).toEqual(['14', '30'])
  })

  it('las cifras no ocupan más que el contenido y llevan clase tabular', () => {
    expect(columns().find('.tc-opt').classes()).toContain('tc-num')
  })
})

describe('TimeColumns teclado y clic', () => {
  it('un clic emite la hora o el minuto', async () => {
    const w = columns()
    await hours(w)[14].trigger('click')
    await minutes(w)[30].trigger('click')
    expect(w.emitted('update:hour')).toEqual([[14]])
    expect(w.emitted('update:minute')).toEqual([[30]])
  })

  it('ArrowDown y ArrowUp mueven la selección y el foco', async () => {
    const w = columns({ hour: 14 })
    const down = await press(w, 'hour', 14, 'ArrowDown')
    expect(w.emitted('update:hour')).toEqual([[15]])
    expect(down.defaultPrevented).toBe(true)
    await press(w, 'hour', 14, 'ArrowUp')
    expect(w.emitted('update:hour')![1]).toEqual([13])
    await w.vm.$nextTick()
    expect((document.activeElement as HTMLElement).dataset.value).toBe('13')
  })

  it('sin selección ArrowDown elige el primero y ArrowUp el último', async () => {
    const w = columns()
    await press(w, 'hour', 0, 'ArrowDown')
    await press(w, 'hour', 0, 'ArrowUp')
    expect(w.emitted('update:hour')).toEqual([[0], [23]])
  })

  it('en los extremos las flechas no se salen', async () => {
    const w = columns({ hour: 23, minute: 0, minuteStep: 15 })
    await press(w, 'hour', 23, 'ArrowDown')
    await press(w, 'minute', 0, 'ArrowUp')
    expect(w.emitted('update:hour')).toEqual([[23]])
    expect(w.emitted('update:minute')).toEqual([[0]])
  })

  it('Home y End van a los extremos del minuto con paso', async () => {
    const w = columns({ minute: 15, minuteStep: 15 })
    await press(w, 'minute', 15, 'End')
    await press(w, 'minute', 15, 'Home')
    expect(w.emitted('update:minute')).toEqual([[45], [0]])
  })

  it('Enter confirma y cancela el envío', async () => {
    const w = columns({ hour: 9, minute: 5 })
    const event = await press(w, 'minute', 5, 'Enter')
    expect(w.emitted('confirm')).toHaveLength(1)
    expect(event.defaultPrevented).toBe(true)
  })

  it.each(['Tab', 'a', 'Escape'])('la tecla %s no se intercepta', async (name) => {
    const w = columns({ hour: 9 })
    const event = await press(w, 'hour', 9, name)
    expect(event.defaultPrevented).toBe(false)
    expect(w.emitted('update:hour')).toBeUndefined()
  })
})

describe('TimeColumns límites', () => {
  it('las horas fuera de min y max se marcan y no se eligen', async () => {
    const w = columns({ min: '09:00', max: '17:30' })
    expect(hours(w)[8].attributes('aria-disabled')).toBe('true')
    expect(hours(w)[9].attributes('aria-disabled')).toBeUndefined()
    expect(hours(w)[17].attributes('aria-disabled')).toBeUndefined()
    expect(hours(w)[18].attributes('aria-disabled')).toBe('true')
    await hours(w)[8].trigger('click')
    expect(w.emitted('update:hour')).toBeUndefined()
  })

  it('los minutos dependen de la hora elegida', async () => {
    const w = columns({ hour: 17, min: '09:00', max: '17:30' })
    expect(minutes(w)[30].attributes('aria-disabled')).toBeUndefined()
    expect(minutes(w)[31].attributes('aria-disabled')).toBe('true')
    await minutes(w)[31].trigger('click')
    expect(w.emitted('update:minute')).toBeUndefined()
  })

  it('sin hora elegida los minutos no se bloquean', () => {
    const w = columns({ min: '09:00' })
    expect(minutes(w).every((option) => option.attributes('aria-disabled') === undefined)).toBe(true)
  })

  it('una flecha hacia una opción bloqueada no la elige', async () => {
    const w = columns({ hour: 9, min: '09:00' })
    await press(w, 'hour', 9, 'ArrowUp')
    expect(w.emitted('update:hour')).toBeUndefined()
  })
})

describe('TimeColumns desplazamiento', () => {
  it('al montar acerca a la vista las opciones elegidas', () => {
    const calls: string[] = []
    const original = HTMLElement.prototype.scrollIntoView
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      calls.push(this.textContent ?? '')
    }
    try {
      columns({ hour: 14, minute: 30 })
      expect(calls).toEqual(['14', '30'])
    } finally {
      HTMLElement.prototype.scrollIntoView = original
    }
  })

  it('sin selección no desplaza nada y sin soporte del navegador no truena', () => {
    const calls: string[] = []
    const original = HTMLElement.prototype.scrollIntoView
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      calls.push('x')
    }
    try {
      columns()
      expect(calls).toEqual([])
    } finally {
      HTMLElement.prototype.scrollIntoView = original
    }
    wrapper!.unmount()
    ;(HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView = undefined
    expect(() => columns({ hour: 1 })).not.toThrow()
    HTMLElement.prototype.scrollIntoView = original
  })
})

describe('TimeColumns parada de tabulación con valor fuera del paso', () => {
  it('con 10:07 y paso 15 la parada de minutos es la opción más cercana', () => {
    const w = columns({ hour: 10, minute: 7, minuteStep: 15 })
    expect(w.findAll('[data-list=minute][tabindex="0"]').map((option) => option.text())).toEqual(['00'])
  })

  it('con 10:08 la más cercana es 15 y con 10:53 es 45', () => {
    expect(
      columns({ hour: 10, minute: 8, minuteStep: 15 })
        .findAll('[data-list=minute][tabindex="0"]')
        .map((o) => o.text()),
    ).toEqual(['15'])
    wrapper!.unmount()
    expect(
      columns({ hour: 10, minute: 53, minuteStep: 15 })
        .findAll('[data-list=minute][tabindex="0"]')
        .map((o) => o.text()),
    ).toEqual(['45'])
  })

  it('siempre hay exactamente una parada por lista', () => {
    const w = columns({ hour: 3, minute: 59, minuteStep: 7 })
    expect(w.findAll('[data-list=minute][tabindex="0"]')).toHaveLength(1)
    expect(w.findAll('[data-list=hour][tabindex="0"]')).toHaveLength(1)
  })
})
