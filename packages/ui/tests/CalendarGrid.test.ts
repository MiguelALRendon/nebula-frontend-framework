import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import CalendarGrid from '../src/components/internal/CalendarGrid.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function grid(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(CalendarGrid, {
    props: { view: { year: 2026, month: 2 }, focusDay: '2026-03-15', today: '2026-03-15', region: 'mx', ...props },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const days = (w: VueWrapper) => w.findAll('.cg-day')
const day = (w: VueWrapper, iso: string) => w.find(`[data-iso="${iso}"]`)
const key = async (w: VueWrapper, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  w.find('[role=grid]').element.dispatchEvent(event)
  await w.vm.$nextTick()
  return event
}
const last = (w: VueWrapper, name: string) => w.emitted(name)?.slice(-1)[0]?.[0]

describe('CalendarGrid estructura', () => {
  it('marzo de 2026 muestra 31 días y el encabezado del mes', () => {
    const w = grid()
    expect(days(w)).toHaveLength(31)
    expect(w.find('.cg-month').text().toLowerCase()).toBe('marzo de 2026')
    expect(w.find('[role=grid]').attributes('aria-label')?.toLowerCase()).toBe('marzo de 2026')
  })

  it('solo el día enfocado está en el orden de tabulación', () => {
    const w = grid()
    expect(
      days(w)
        .filter((cell) => cell.attributes('tabindex') === '0')
        .map((cell) => cell.attributes('data-iso')),
    ).toEqual(['2026-03-15'])
  })

  it('en México la semana empieza en lunes y en Estados Unidos en domingo', () => {
    const mx = grid()
      .findAll('[role=columnheader]')
      .map((cell) => cell.text())
    expect(mx[0]).toBe('L')
    wrapper!.unmount()
    const us = grid({ region: 'us' })
      .findAll('[role=columnheader]')
      .map((cell) => cell.text())
    expect(us[0]).toBe('D')
    expect(us).toHaveLength(7)
  })

  it('con el diccionario inglés los nombres salen en inglés', () => {
    const w = grid({ region: 'us' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(w.find('.cg-month').text().toLowerCase()).toBe('march 2026')
    expect(w.findAll('[role=columnheader]')[0].text()).toBe('S')
  })

  it('cada día tiene nombre accesible largo y hoy se marca', () => {
    const w = grid()
    expect(day(w, '2026-03-15').attributes('aria-label')).toContain('15')
    expect(day(w, '2026-03-15').attributes('aria-current')).toBe('date')
    expect(day(w, '2026-03-16').attributes('aria-current')).toBeUndefined()
    expect(day(w, '2026-03-15').classes()).toContain('is-today')
  })

  it('los días son celdas con cifras y la rejilla tiene filas', () => {
    const w = grid()
    expect(w.findAll('[role=row]').length).toBeGreaterThanOrEqual(5)
    expect(day(w, '2026-03-09').text()).toBe('9')
  })

  it('los botones de navegación tienen etiqueta del diccionario', () => {
    const w = grid({}, { provide: provideI18n(echoI18n) })
    const labels = w.findAll('header button').map((button) => button.attributes('aria-label'))
    expect(labels).toEqual(['⟦nebula.calendar.prevMonth⟧', '⟦nebula.calendar.nextMonth⟧'])
  })
})

describe('CalendarGrid selección y límites', () => {
  it('un clic emite select con el día', async () => {
    const w = grid()
    await day(w, '2026-03-20').trigger('click')
    expect(w.emitted('select')).toEqual([['2026-03-20']])
  })

  it('un día fuera de min y max no se elige y se marca deshabilitado', async () => {
    const w = grid({ min: '2026-03-10', max: '2026-03-20' })
    await day(w, '2026-03-09').trigger('click')
    await day(w, '2026-03-21').trigger('click')
    expect(w.emitted('select')).toBeUndefined()
    expect(day(w, '2026-03-09').attributes('aria-disabled')).toBe('true')
    expect(day(w, '2026-03-09').classes()).toContain('is-off')
    expect(day(w, '2026-03-10').attributes('aria-disabled')).toBeUndefined()
    await day(w, '2026-03-10').trigger('click')
    expect(w.emitted('select')).toEqual([['2026-03-10']])
  })

  it('con min mayor que max ningún día se elige', async () => {
    const w = grid({ min: '2026-03-20', max: '2026-03-10' })
    await day(w, '2026-03-15').trigger('click')
    expect(w.emitted('select')).toBeUndefined()
  })

  it('el día elegido se marca seleccionado y es el borde', () => {
    const w = grid({ selected: '2026-03-12' })
    expect(day(w, '2026-03-12').attributes('aria-selected')).toBe('true')
    expect(day(w, '2026-03-12').classes()).toContain('is-edge')
    expect(day(w, '2026-03-13').attributes('aria-selected')).toBe('false')
  })

  it('un rango marca extremos y días intermedios con forma distinta', () => {
    const w = grid({ rangeStart: '2026-03-10', rangeEnd: '2026-03-13' })
    expect(day(w, '2026-03-10').classes()).toContain('is-edge')
    expect(day(w, '2026-03-13').classes()).toContain('is-edge')
    expect(day(w, '2026-03-11').classes()).toContain('is-in')
    expect(day(w, '2026-03-11').classes()).not.toContain('is-edge')
    expect(day(w, '2026-03-14').classes()).not.toContain('is-in')
    expect(day(w, '2026-03-09').attributes('aria-selected')).toBe('false')
    expect(day(w, '2026-03-12').attributes('aria-selected')).toBe('true')
  })

  it('un rango parcial usa la vista previa, también hacia atrás', () => {
    const forward = grid({ rangeStart: '2026-03-10', preview: '2026-03-12' })
    expect(day(forward, '2026-03-11').classes()).toContain('is-in')
    expect(day(forward, '2026-03-12').classes()).toContain('is-edge')
    forward.unmount()
    const backward = grid({ rangeStart: '2026-03-10', preview: '2026-03-08' })
    expect(day(backward, '2026-03-09').classes()).toContain('is-in')
    expect(day(backward, '2026-03-08').classes()).toContain('is-edge')
  })

  it('un solo clic sin fin marca solo el inicio', () => {
    const w = grid({ rangeStart: '2026-03-10' })
    expect(w.findAll('.is-edge')).toHaveLength(1)
    expect(w.findAll('.is-in')).toHaveLength(0)
  })

  it('pasar el puntero emite hover con el día y al salir con nulo', async () => {
    const w = grid()
    await day(w, '2026-03-05').trigger('pointerenter')
    await day(w, '2026-03-05').trigger('pointerleave')
    expect(w.emitted('hover')).toEqual([['2026-03-05'], [null]])
  })
})

describe('CalendarGrid teclado', () => {
  it.each([
    ['ArrowRight', '2026-03-16'],
    ['ArrowLeft', '2026-03-14'],
    ['ArrowDown', '2026-03-22'],
    ['ArrowUp', '2026-03-08'],
    ['Home', '2026-03-09'],
    ['End', '2026-03-15'],
    ['PageDown', '2026-04-15'],
    ['PageUp', '2026-02-15'],
  ])('%s desde el 15 de marzo enfoca %s', async (name, expected) => {
    const w = grid()
    const event = await key(w, name)
    expect(last(w, 'update:focusDay')).toBe(expected)
    expect(event.defaultPrevented).toBe(true)
  })

  it('en domingo-primero Home y End cambian de extremo', async () => {
    const w = grid({ region: 'us' })
    await key(w, 'Home')
    expect(last(w, 'update:focusDay')).toBe('2026-03-15')
    await key(w, 'End')
    expect(last(w, 'update:focusDay')).toBe('2026-03-21')
  })

  it('cruzar el mes con las flechas cambia la vista', async () => {
    const w = grid({ focusDay: '2026-03-31' })
    await key(w, 'ArrowRight')
    expect(last(w, 'update:focusDay')).toBe('2026-04-01')
    expect(last(w, 'update:view')).toEqual({ year: 2026, month: 3 })
  })

  it('cruzar el año hacia atrás cambia la vista', async () => {
    const w = grid({ view: { year: 2026, month: 0 }, focusDay: '2026-01-01' })
    await key(w, 'ArrowLeft')
    expect(last(w, 'update:focusDay')).toBe('2025-12-31')
    expect(last(w, 'update:view')).toEqual({ year: 2025, month: 11 })
  })

  it('moverse dentro del mes no cambia la vista', async () => {
    const w = grid()
    await key(w, 'ArrowRight')
    expect(w.emitted('update:view')).toBeUndefined()
  })

  it('RePág desde el 31 de enero cae en el último día de febrero', async () => {
    const w = grid({ view: { year: 2026, month: 0 }, focusDay: '2026-01-31' })
    await key(w, 'PageDown')
    expect(last(w, 'update:focusDay')).toBe('2026-02-28')
    expect(last(w, 'update:view')).toEqual({ year: 2026, month: 1 })
  })

  it('Enter y espacio eligen el día enfocado salvo que esté deshabilitado', async () => {
    const w = grid()
    await key(w, 'Enter')
    await key(w, ' ')
    expect(w.emitted('select')).toEqual([['2026-03-15'], ['2026-03-15']])
    w.unmount()
    const blocked = grid({ min: '2026-03-20' })
    await key(blocked, 'Enter')
    expect(blocked.emitted('select')).toBeUndefined()
  })

  it.each(['Tab', 'a', 'Escape', 'Shift'])('la tecla %s no se intercepta', async (name) => {
    const w = grid()
    const event = await key(w, name)
    expect(event.defaultPrevented).toBe(false)
    expect(w.emitted('update:focusDay')).toBeUndefined()
  })

  it('una fecha enfocada inválida no truena', async () => {
    const w = grid({ focusDay: 'nada' })
    const event = await key(w, 'ArrowRight')
    expect(event.defaultPrevented).toBe(false)
  })

  it('las flechas de navegación cambian de mes', async () => {
    const w = grid()
    const [prev, next] = w.findAll('header button')
    await prev.trigger('click')
    await next.trigger('click')
    expect(w.emitted('update:view')).toEqual([[{ year: 2026, month: 1 }], [{ year: 2026, month: 3 }]])
  })

  it('en diciembre el siguiente mes salta de año', async () => {
    const w = grid({ view: { year: 2026, month: 11 }, focusDay: '2026-12-15' })
    await w.findAll('header button')[1].trigger('click')
    expect(last(w, 'update:view')).toEqual({ year: 2027, month: 0 })
  })

  it('el método focus enfoca el día enfocado', async () => {
    const w = grid()
    ;(w.vm as unknown as { focus: () => void }).focus()
    await w.vm.$nextTick()
    await w.vm.$nextTick()
    expect(document.activeElement).toBe(day(w, '2026-03-15').element)
  })

  it('al moverse con el teclado el foco real acompaña', async () => {
    const w = grid()
    await key(w, 'ArrowRight')
    await w.vm.$nextTick()
    expect(document.activeElement).toBe(day(w, '2026-03-16').element)
  })
})
