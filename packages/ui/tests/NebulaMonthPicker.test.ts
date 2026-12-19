import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaMonthPicker from '../src/components/NebulaMonthPicker.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function picker(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaMonthPicker, {
    props: {
      label: 'Periodo fiscal',
      modelValue: '',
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
const cell = (index: number) => new DOMWrapper(document.body.querySelector(`[data-month="${index}"]`)!)
const flush = async (w: VueWrapper) => {
  await w.vm.$nextTick()
  await w.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const open = async (w: VueWrapper) => {
  await w.find('button.mp-field').trigger('click')
  await flush(w)
}
const press = async (w: VueWrapper, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  dialog()!.element.dispatchEvent(event)
  await flush(w)
  return event
}
const year = () => document.body.querySelector('.mp-year')!.textContent

describe('NebulaMonthPicker selección', () => {
  it('elegir marzo de 2026 emite 2026-03 y cierra', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await cell(2).trigger('click')
    await flush(w)
    expect(models(w)).toEqual(['2026-03'])
    expect(dialog()).toBeNull()
  })

  it('cambiar de año con la flecha derecha y elegir un mes', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await new DOMWrapper(document.body.querySelectorAll('.mp-head button')[1]).trigger('click')
    await flush(w)
    expect(year()).toBe('2027')
    await cell(5).trigger('click')
    expect(models(w)).toEqual(['2027-06'])
  })

  it('la flecha izquierda retrocede de año', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await new DOMWrapper(document.body.querySelectorAll('.mp-head button')[0]).trigger('click')
    await flush(w)
    expect(year()).toBe('2025')
  })

  it('un mes fuera de min y max no es seleccionable y se marca', async () => {
    const w = picker({ modelValue: '2026-06', min: '2026-03', max: '2026-09' })
    await open(w)
    expect(cell(1).attributes('aria-disabled')).toBe('true')
    expect(cell(2).attributes('aria-disabled')).toBeUndefined()
    expect(cell(8).attributes('aria-disabled')).toBeUndefined()
    expect(cell(9).attributes('aria-disabled')).toBe('true')
    await cell(1).trigger('click')
    await cell(9).trigger('click')
    expect(models(w)).toBeUndefined()
    expect(dialog()).not.toBeNull()
  })

  it('con min mayor que max ningún mes se elige', async () => {
    const w = picker({ modelValue: '2026-06', min: '2026-09', max: '2026-03' })
    await open(w)
    await cell(5).trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('un límite que no es mes se ignora', async () => {
    const w = picker({ modelValue: '2026-06', min: 'x', max: '2026-6' })
    await open(w)
    expect(document.body.querySelectorAll('[aria-disabled="true"]')).toHaveLength(0)
  })

  it('el mes elegido se marca y los demás no', async () => {
    const w = picker({ modelValue: '2026-03' })
    await open(w)
    expect(document.body.querySelectorAll('[aria-selected="true"]')).toHaveLength(1)
    expect(cell(2).attributes('aria-selected')).toBe('true')
  })

  it('un año distinto al del valor no marca ningún mes', async () => {
    const w = picker({ modelValue: '2026-03' })
    await open(w)
    await new DOMWrapper(document.body.querySelectorAll('.mp-head button')[1]).trigger('click')
    await flush(w)
    expect(document.body.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
  })

  it('un valor inválido abre en el año actual sin marcar nada', async () => {
    const w = picker({ modelValue: 'nada' })
    await open(w)
    expect(year()).toBe(String(new Date().getFullYear()))
    expect(document.body.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
  })
})

describe('NebulaMonthPicker teclado', () => {
  it.each([
    ['ArrowRight', 5, 2026, 6],
    ['ArrowLeft', 5, 2026, 4],
    ['ArrowDown', 5, 2026, 8],
    ['ArrowUp', 5, 2026, 2],
    ['PageDown', 5, 2027, 5],
    ['PageUp', 5, 2025, 5],
    ['Home', 5, 2026, 0],
    ['End', 5, 2026, 11],
  ])('%s desde junio de 2026 deja el foco en %i/%i/%i', async (name, _from, expectedYear, expectedMonth) => {
    const w = picker({ modelValue: '2026-06' })
    await open(w)
    const event = await press(w, name)
    expect(event.defaultPrevented).toBe(true)
    expect(year()).toBe(String(expectedYear))
    expect(cell(expectedMonth).attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(cell(expectedMonth).element)
  })

  it('moverse más allá de diciembre cambia de año', async () => {
    const w = picker({ modelValue: '2026-12' })
    await open(w)
    await press(w, 'ArrowRight')
    expect(year()).toBe('2027')
    expect(cell(0).attributes('tabindex')).toBe('0')
  })

  it('moverse antes de enero cambia al año anterior', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await press(w, 'ArrowUp')
    expect(year()).toBe('2025')
    expect(cell(9).attributes('tabindex')).toBe('0')
  })

  it('Enter y espacio eligen el mes enfocado y Escape cierra devolviendo el foco', async () => {
    const w = picker({ modelValue: '2026-06' })
    await open(w)
    await press(w, 'ArrowRight')
    await press(w, 'Enter')
    expect(models(w)).toEqual(['2026-07'])
    await open(w)
    await press(w, ' ')
    expect(models(w)).toEqual(['2026-07'])
    await open(w)
    await press(w, 'Escape')
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(w.find('button.mp-field').element)
  })

  it.each(['Tab', 'a', 'Shift'])('la tecla %s no se intercepta', async (name) => {
    const w = picker({ modelValue: '2026-06' })
    await open(w)
    const event = await press(w, name)
    expect(event.defaultPrevented).toBe(false)
  })

  it('Enter sobre un mes bloqueado no emite', async () => {
    const w = picker({ modelValue: '2026-06', max: '2026-06' })
    await open(w)
    await press(w, 'ArrowRight')
    await press(w, 'Enter')
    expect(models(w)).toBeUndefined()
  })

  it('ArrowDown en el campo abre la superficie', async () => {
    const w = picker()
    await w.find('button.mp-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).not.toBeNull()
  })

  it('un clic fuera cierra sin cambiar el valor', async () => {
    const w = picker({ modelValue: '2026-06' })
    await open(w)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flush(w)
    expect(dialog()).toBeNull()
    expect(models(w)).toBeUndefined()
  })

  it('deshabilitado no abre', async () => {
    const w = picker({ disabled: true })
    await w.find('button.mp-field').trigger('click')
    await w.find('button.mp-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).toBeNull()
    expect(w.classes()).toContain('is-disabled')
  })
})

describe('NebulaMonthPicker formato regional, textos y estructura', () => {
  it('muestra el periodo con el nombre del mes de la región', () => {
    expect(picker({ modelValue: '2026-03' }).find('.mp-value').text()).toBe('Marzo de 2026')
  })

  it('en inglés con el diccionario inglés los nombres salen en inglés', async () => {
    const w = picker({ modelValue: '2026-03', region: 'us' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(w.find('.mp-value').text().toLowerCase()).toBe('march 2026')
    await open(w)
    expect(cell(2).text().toLowerCase()).toBe('march')
  })

  it('solo se capitaliza la inicial: diciembre de 2026 no pasa a Diciembre De 2026', () => {
    expect(picker({ modelValue: '2026-12' }).find('.mp-value').text()).toBe('Diciembre de 2026')
  })

  it('los nombres de mes de la rejilla llevan solo la inicial en mayúscula', async () => {
    const w = picker({ modelValue: '2026-12' })
    await open(w)
    expect(cell(11).text()).toBe('Diciembre')
    expect(cell(0).text()).toBe('Enero')
  })

  it('el estilo ya no usa text-transform para capitalizar', () => {
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaMonthPicker.vue'), 'utf8')).not.toContain('text-transform')
  })

  it('sin valor muestra el marcador del diccionario', () => {
    expect(
      picker({}, { provide: provideI18n(echoI18n) })
        .find('.mp-value')
        .text(),
    ).toBe('⟦nebula.monthpicker.placeholder⟧')
  })

  it('declara combobox con diálogo, icono de calendario y nombre accesible', async () => {
    const w = picker({}, { provide: provideI18n(echoI18n) })
    const button = w.find('button.mp-field')
    expect(button.attributes('role')).toBe('combobox')
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(w.findComponent(NebulaIcon).props('name')).toBe('date')
    expect(button.attributes('aria-labelledby')).toContain(w.find('.mp-label').attributes('id'))
    await open(w)
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(dialog()!.attributes('aria-label')).toBe('⟦nebula.monthpicker.dialog⟧')
    expect(document.body.querySelector('.mp-head button')!.getAttribute('aria-label')).toBe('⟦nebula.monthpicker.prevYear⟧')
  })

  it('el año usa cifras tabulares y la rejilla tiene 12 meses en 4 filas', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    expect(document.body.querySelector('.mp-year')!.classList.contains('n-num')).toBe(true)
    expect(document.body.querySelectorAll('[role=gridcell]')).toHaveLength(12)
    expect(document.body.querySelectorAll('[role=row]')).toHaveLength(4)
  })
})

describe('NebulaMonthPicker camino feliz', () => {
  it('elegir el periodo de un mes y año', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await cell(11).trigger('click')
    expect(models(w)).toEqual(['2026-12'])
  })
})

describe('NebulaMonthPicker foco y aria-controls', () => {
  it('el campo apunta a su superficie con aria-controls solo mientras está abierta', async () => {
    const w = picker()
    expect(w.find('button.mp-field').attributes('aria-controls')).toBeUndefined()
    await w.find('button.mp-field').trigger('click')
    await flush(w)
    expect(w.find('button.mp-field').attributes('aria-controls')).toBe(dialog()!.attributes('id'))
    expect(dialog()!.attributes('id')).toMatch(/\S/)
  })

  it('con Tab el foco sale de la superficie y la cierra sin robar el foco', async () => {
    const w = picker()
    const outside = document.createElement('button')
    document.body.append(outside)
    await w.find('button.mp-field').trigger('click')
    await flush(w)
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await flush(w)
    expect(dialog()).toBeNull()
    expect(document.activeElement).not.toBe(w.find('button.mp-field').element)
    outside.remove()
  })

  it('el foco que se mueve dentro de la superficie no la cierra', async () => {
    const w = picker()
    await w.find('button.mp-field').trigger('click')
    await flush(w)
    const inner = dialog()!.element.querySelector('button') as HTMLElement
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: inner }))
    await flush(w)
    expect(dialog()).not.toBeNull()
  })
})

describe('NebulaMonthPicker apertura repetida', () => {
  it('un ArrowDown con la superficie abierta no devuelve el año ni el foco al valor', async () => {
    const w = picker({ modelValue: '2026-01' })
    await open(w)
    await new DOMWrapper(document.body.querySelectorAll('.mp-head button')[1]).trigger('click')
    await flush(w)
    await w.find('button.mp-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(year()).toBe('2027')
  })
})
