import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaDateRangePicker from '../src/components/NebulaDateRangePicker.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function picker(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaDateRangePicker, {
    props: {
      label: 'Periodo',
      modelValue: null,
      today: '2026-03-15',
      region: 'mx',
      'onUpdate:modelValue': (value: unknown) => wrapper?.setProps({ modelValue: value as { start: string; end: string } }),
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
const shortcuts = () => [...document.body.querySelectorAll('.dr-shortcuts button')].map((button) => new DOMWrapper(button))
const flush = async (w: VueWrapper) => {
  await w.vm.$nextTick()
  await w.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const open = async (w: VueWrapper) => {
  await w.find('button.dr-field').trigger('click')
  await flush(w)
}

describe('NebulaDateRangePicker selección', () => {
  it('dos clics definen inicio y fin y cierran', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-10').trigger('click')
    expect(models(w)).toBeUndefined()
    expect(dialog()).not.toBeNull()
    await day('2026-03-20').trigger('click')
    await flush(w)
    expect(models(w)).toEqual([{ start: '2026-03-10', end: '2026-03-20' }])
    expect(dialog()).toBeNull()
  })

  it('si el segundo clic es anterior se intercambian', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-20').trigger('click')
    await day('2026-03-10').trigger('click')
    expect(models(w)).toEqual([{ start: '2026-03-10', end: '2026-03-20' }])
  })

  it('dos clics en el mismo día dan un rango de un día', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-12').trigger('click')
    await day('2026-03-12').trigger('click')
    expect(models(w)).toEqual([{ start: '2026-03-12', end: '2026-03-12' }])
  })

  it('un solo clic marca el inicio y no emite', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-10').trigger('click')
    expect(day('2026-03-10').classes()).toContain('is-edge')
    expect(models(w)).toBeUndefined()
  })

  it('al pasar el puntero se ve la vista previa del rango', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-10').trigger('click')
    await day('2026-03-14').trigger('pointerenter')
    expect(day('2026-03-12').classes()).toContain('is-in')
    expect(day('2026-03-14').classes()).toContain('is-edge')
    await day('2026-03-14').trigger('pointerleave')
    await flush(w)
    expect(day('2026-03-14').classes()).not.toContain('is-edge')
    expect(day('2026-03-15').classes()).toContain('is-edge')
  })

  it('el rango del valor se muestra marcado al abrir', async () => {
    const w = picker({ modelValue: { start: '2026-03-05', end: '2026-03-08' } })
    await open(w)
    expect(day('2026-03-05').classes()).toContain('is-edge')
    expect(day('2026-03-08').classes()).toContain('is-edge')
    expect(day('2026-03-06').classes()).toContain('is-in')
  })

  it('un día fuera de min y max no inicia ni termina el rango', async () => {
    const w = picker({ min: '2026-03-10', max: '2026-03-20' })
    await open(w)
    await day('2026-03-09').trigger('click')
    await day('2026-03-10').trigger('click')
    await day('2026-03-21').trigger('click')
    expect(models(w)).toBeUndefined()
    await day('2026-03-20').trigger('click')
    expect(models(w)).toEqual([{ start: '2026-03-10', end: '2026-03-20' }])
  })

  it('Escape cancela la selección pendiente y devuelve el foco', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-10').trigger('click')
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    dialog()!.element.dispatchEvent(event)
    await flush(w)
    expect(event.defaultPrevented).toBe(true)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(w.find('button.dr-field').element)
    await open(w)
    expect(document.body.querySelectorAll('.is-edge')).toHaveLength(0)
  })

  it('otras teclas no cierran', async () => {
    const w = picker()
    await open(w)
    dialog()!.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
    await flush(w)
    expect(dialog()).not.toBeNull()
  })

  it('un clic fuera cierra y deshabilitado no abre', async () => {
    const w = picker()
    await open(w)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flush(w)
    expect(dialog()).toBeNull()
    w.unmount()
    const off = picker({ disabled: true })
    await open(off)
    expect(dialog()).toBeNull()
  })

  it('ArrowDown en el campo abre', async () => {
    const w = picker()
    await w.find('button.dr-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(dialog()).not.toBeNull()
  })
})

describe('NebulaDateRangePicker atajos', () => {
  it('este mes fija el primer y el último día del mes', async () => {
    const w = picker()
    await open(w)
    await shortcuts()[0].trigger('click')
    await flush(w)
    expect(models(w)).toEqual([{ start: '2026-03-01', end: '2026-03-31' }])
    expect(dialog()).toBeNull()
  })

  it('últimos 30 días fija hoy menos 29 a hoy', async () => {
    const w = picker()
    await open(w)
    await shortcuts()[1].trigger('click')
    expect(models(w)).toEqual([{ start: '2026-02-14', end: '2026-03-15' }])
  })

  it('los atajos por defecto tienen el texto del diccionario', async () => {
    const w = picker({}, { provide: provideI18n(echoI18n) })
    await open(w)
    expect(shortcuts().map((button) => button.text())).toEqual(['⟦nebula.daterangepicker.thisMonth⟧', '⟦nebula.daterangepicker.last30Days⟧'])
    expect(document.body.querySelector('.dr-shortcuts')!.getAttribute('aria-label')).toBe('⟦nebula.daterangepicker.shortcuts⟧')
  })

  it('los atajos personalizados aceptan un rango fijo o una función de hoy', async () => {
    const w = picker({
      shortcuts: [
        { id: 'q1', label: 'Primer trimestre', range: { start: '2026-01-01', end: '2026-03-31' } },
        { id: 'week', label: 'Última semana', range: (today: string) => ({ start: `${today.slice(0, 8)}09`, end: today }) },
      ],
    })
    await open(w)
    expect(shortcuts().map((button) => button.text())).toEqual(['Primer trimestre', 'Última semana'])
    await shortcuts()[1].trigger('click')
    expect(models(w)).toEqual([{ start: '2026-03-09', end: '2026-03-15' }])
    await open(w)
    await shortcuts()[0].trigger('click')
    expect(models(w)![1]).toEqual({ start: '2026-01-01', end: '2026-03-31' })
  })

  it('un atajo fuera de min y max queda deshabilitado y no actúa', async () => {
    const w = picker({ min: '2026-03-05', max: '2026-03-20' })
    await open(w)
    expect(shortcuts().every((button) => button.attributes('disabled') !== undefined)).toBe(true)
    await shortcuts()[0].trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('un atajo dentro de los límites sí actúa', async () => {
    const w = picker({ min: '2026-01-01', max: '2026-12-31' })
    await open(w)
    expect(shortcuts().every((button) => button.attributes('disabled') === undefined)).toBe(true)
  })
})

describe('NebulaDateRangePicker formato regional y textos', () => {
  it('muestra el rango con fechas cortas de la región', () => {
    const text = picker({ modelValue: { start: '2026-03-01', end: '2026-03-31' } })
      .find('.dr-value')
      .text()
    expect(text).toContain('–')
    expect(text).toContain('2026')
  })

  it('con un rango inválido muestra el marcador', () => {
    const w = picker({ modelValue: { start: 'x', end: 'y' } }, { provide: provideI18n(echoI18n) })
    expect(w.find('.dr-value').text()).toBe('⟦nebula.daterangepicker.placeholder⟧')
  })

  it('en inglés los meses salen en inglés', () => {
    const text = picker({ modelValue: { start: '2026-03-01', end: '2026-03-31' }, region: 'us' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
      .find('.dr-value')
      .text()
    expect(text).toContain('Mar')
  })

  it('en Estados Unidos la semana empieza en domingo y en México en lunes', async () => {
    const us = picker({ region: 'us' })
    await open(us)
    expect(document.body.querySelectorAll('[role=columnheader]')[0].textContent).toBe('D')
    us.unmount()
    const mx = picker({ region: 'mx' })
    await open(mx)
    expect(document.body.querySelectorAll('[role=columnheader]')[0].textContent).toBe('L')
  })

  it('es un combobox con diálogo e icono, el valor es tabular y el diálogo tiene nombre', async () => {
    const w = picker({}, { provide: provideI18n(echoI18n) })
    const button = w.find('button.dr-field')
    expect(button.attributes('role')).toBe('combobox')
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    expect(w.findComponent(NebulaIcon).props('name')).toBe('date')
    expect(w.find('.dr-value').classes()).toContain('n-num')
    await open(w)
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(dialog()!.attributes('aria-label')).toBe('⟦nebula.daterangepicker.dialog⟧')
  })
})

describe('NebulaDateRangePicker camino feliz', () => {
  it('elegir el rango de un periodo con dos clics', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-02').trigger('click')
    await day('2026-03-06').trigger('click')
    await flush(w)
    expect(w.find('.dr-value').text()).toContain('2026')
    expect(models(w)).toEqual([{ start: '2026-03-02', end: '2026-03-06' }])
  })
})

describe('NebulaDateRangePicker foco y aria-controls', () => {
  it('el campo apunta a su superficie con aria-controls solo mientras está abierta', async () => {
    const w = picker()
    expect(w.find('button.dr-field').attributes('aria-controls')).toBeUndefined()
    await w.find('button.dr-field').trigger('click')
    await flush(w)
    expect(w.find('button.dr-field').attributes('aria-controls')).toBe(dialog()!.attributes('id'))
    expect(dialog()!.attributes('id')).toMatch(/\S/)
  })

  it('con Tab el foco sale de la superficie y la cierra sin robar el foco', async () => {
    const w = picker()
    const outside = document.createElement('button')
    document.body.append(outside)
    await w.find('button.dr-field').trigger('click')
    await flush(w)
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await flush(w)
    expect(dialog()).toBeNull()
    expect(document.activeElement).not.toBe(w.find('button.dr-field').element)
    outside.remove()
  })

  it('el foco que se mueve dentro de la superficie no la cierra', async () => {
    const w = picker()
    await w.find('button.dr-field').trigger('click')
    await flush(w)
    const inner = dialog()!.element.querySelector('button') as HTMLElement
    dialog()!.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: inner }))
    await flush(w)
    expect(dialog()).not.toBeNull()
  })
})

describe('NebulaDateRangePicker apertura repetida', () => {
  it('un ArrowDown con la superficie abierta no descarta el primer clic del rango', async () => {
    const w = picker()
    await open(w)
    await day('2026-03-10').trigger('click')
    await w.find('button.dr-field').trigger('keydown', { key: 'ArrowDown' })
    await flush(w)
    expect(day('2026-03-10').classes()).toContain('is-edge')
    await day('2026-03-13').trigger('click')
    expect(models(w)).toEqual([{ start: '2026-03-10', end: '2026-03-13' }])
  })
})
