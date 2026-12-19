import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, h } from 'vue'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaDatePicker from '../src/components/NebulaDatePicker.vue'
import { createI18n, setLocale } from '../src/utils/i18n'
import { registerRegion, regionState, setRegion } from '../src/utils/region'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'
import { declaredIn } from './support/sfc-style'

enableAutoUnmount(afterEach)

const HEIGHT = 340

beforeEach(() => {
  setLocale('es')
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('cal') ? Math.min(HEIGHT, Number.parseFloat(this.style.maxHeight)) : 0
    },
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
  delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight
})

const render = (props: Record<string, unknown> = {}, provide: Record<symbol, unknown> = {}) =>
  mount(NebulaDatePicker, { props: { today: '2026-03-15', ...props }, attachTo: document.body, global: { stubs: { teleport: true }, provide } })
const trigger = (wrapper: VueWrapper) => wrapper.find('button.control')
const dialog = (wrapper: VueWrapper) => wrapper.find('[role=dialog]')
const open = async (wrapper: VueWrapper) => {
  await trigger(wrapper).trigger('click')
  await flushPromises()
}
const popStyle = (wrapper: VueWrapper) => (dialog(wrapper).element as HTMLElement).style
const headers = (wrapper: VueWrapper) => wrapper.findAll('[role=columnheader]').map((node) => node.text())
const footer = (wrapper: VueWrapper) => wrapper.findAll('.cal footer button').map((node) => node.text())
const navigation = (wrapper: VueWrapper) => wrapper.findAll('.cg-head button').map((node) => node.attributes('aria-label'))
const day = (wrapper: VueWrapper, number: number) => wrapper.findAll('.cg-day').find((node) => node.text() === String(number))!
const focused = (wrapper: VueWrapper) => wrapper.find('.cg-day[tabindex="0"]').text()
const month = (wrapper: VueWrapper) => wrapper.find('.cg-month').text()
const press = (wrapper: VueWrapper, ...keys: string[]) =>
  keys.reduce<Promise<unknown>>(
    (chain, key) =>
      chain.then(async () => {
        await wrapper.find('.cg-grid').trigger('keydown', { key })
        await flushPromises()
      }),
    Promise.resolve(),
  )
const placed = (wrapper: VueWrapper, rect: Partial<DOMRect>) => {
  trigger(wrapper).element.getBoundingClientRect = () => ({ right: (rect.left ?? 0) + 200, width: 200, ...rect }) as DOMRect
}
const blanks = (wrapper: VueWrapper) =>
  wrapper
    .findAll('.cg-row')[1]
    .findAll('[role=gridcell]')
    .findIndex((node) => node.text() === '1')

describe('NebulaDatePicker textos', () => {
  it('sin Provider habla español', async () => {
    const wrapper = render({ modelValue: '' })
    expect(wrapper.find('.val').text()).toBe('Elegir fecha')
    await open(wrapper)
    expect(dialog(wrapper).attributes('aria-label')).toBe('Calendario, marzo de 2026')
    expect(navigation(wrapper)).toEqual(['Mes anterior', 'Mes siguiente'])
    expect(headers(wrapper)).toEqual(['L', 'M', 'M', 'J', 'V', 'S', 'D'])
    expect(footer(wrapper)).toEqual(['Hoy'])
  })

  it.each(['Cuándo', '', '$& {month}'])('el placeholder propio %j prevalece sobre el traducido', (placeholder) => {
    setLocale('en')
    expect(render({ placeholder }).find('.val').text()).toBe(placeholder)
  })

  it('cambiar de idioma con el calendario abierto actualiza sus textos', async () => {
    const wrapper = render({ modelValue: '2026-03-10' })
    await open(wrapper)
    expect(footer(wrapper)).toEqual(['Hoy', 'Borrar'])
    setLocale('en')
    await nextTick()
    expect(dialog(wrapper).attributes('aria-label')).toMatch(/^Calendar, /)
    expect(navigation(wrapper)).toEqual(['Previous month', 'Next month'])
    expect(footer(wrapper)).toEqual(['Today', 'Clear'])
    setLocale('es')
    await nextTick()
    expect(footer(wrapper)).toEqual(['Hoy', 'Borrar'])
  })

  it('cambiar de idioma con el selector cerrado actualiza el placeholder', async () => {
    const wrapper = render()
    setLocale('en')
    await nextTick()
    expect(wrapper.find('.val').text()).toBe('Pick a date')
  })

  it('dos selectores con instancias distintas inyectadas no se mezclan ni siguen a la global', async () => {
    const english = render({}, provideI18n(createI18n({ locale: 'en' })))
    const custom = render({}, provideI18n(createI18n({ dictionaries: { es: { 'nebula.datepicker.placeholder': 'Fecha del pedido' } } })))
    setLocale('en')
    await nextTick()
    expect([english.find('.val').text(), custom.find('.val').text()]).toEqual(['Pick a date', 'Fecha del pedido'])
  })

  it('todos los textos propios salen del servicio, con sus parámetros', async () => {
    const empty = render({}, provideI18n(echoI18n))
    expect(empty.find('.val').text()).toBe('⟦nebula.datepicker.placeholder⟧')
    const wrapper = render({ modelValue: '2026-03-10' }, provideI18n(echoI18n))
    await open(wrapper)
    expect(dialog(wrapper).attributes('aria-label')).toBe('⟦nebula.datepicker.calendar {"month":"marzo de 2026"}⟧')
    expect(navigation(wrapper)).toEqual(['⟦nebula.calendar.prevMonth⟧', '⟦nebula.calendar.nextMonth⟧'])
    expect(footer(wrapper)).toEqual(['⟦nebula.datepicker.today⟧', '⟦nebula.datepicker.clear⟧'])
  })
})

describe('NebulaDatePicker comportamiento', () => {
  it('deshabilitado no abre ni con clic ni con flecha abajo', async () => {
    const wrapper = render({ disabled: true })
    trigger(wrapper).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await open(wrapper)
    expect(dialog(wrapper).exists()).toBe(false)
  })

  it('un día anterior al mínimo está deshabilitado y no se elige con clic ni teclado', async () => {
    const wrapper = render({ min: '2026-03-15', modelValue: '2026-03-15' })
    await open(wrapper)
    expect([day(wrapper, 14).attributes('aria-disabled'), day(wrapper, 15).attributes('aria-disabled')]).toEqual(['true', undefined])
    expect([day(wrapper, 14).classes('is-off'), day(wrapper, 15).classes('is-off')]).toEqual([true, false])
    await day(wrapper, 14).trigger('click')
    await press(wrapper, 'ArrowLeft', 'Enter')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(dialog(wrapper).exists()).toBe(true)
  })

  it('un mes que empieza en domingo deja seis huecos y completa semanas', async () => {
    const wrapper = render()
    await open(wrapper)
    expect(blanks(wrapper)).toBe(6)
    expect(wrapper.findAll('.cg-day')).toHaveLength(31)
    expect(wrapper.findAll('.cg-row').every((row) => row.findAll('[role=gridcell]').length === 7 || row.findAll('[role=columnheader]').length === 7)).toBe(true)
  })

  it.each([
    [['ArrowLeft'], '14', 'marzo de 2026'],
    [['ArrowRight'], '16', 'marzo de 2026'],
    [['ArrowUp'], '8', 'marzo de 2026'],
    [['ArrowDown'], '22', 'marzo de 2026'],
    [['ArrowUp', 'ArrowUp', 'ArrowUp'], '22', 'febrero de 2026'],
    [['ArrowDown', 'ArrowDown', 'ArrowDown'], '5', 'abril de 2026'],
  ])('las teclas %j mueven el foco al día %s de %s', async (keys, expected, label) => {
    const wrapper = render()
    await open(wrapper)
    await press(wrapper, ...keys)
    expect([focused(wrapper), month(wrapper)]).toEqual([expected, label])
  })

  it.each([
    ['PageUp', 'febrero de 2026'],
    ['PageDown', 'abril de 2026'],
  ])('%s cambia a %s sin elegir fecha', async (key, label) => {
    const wrapper = render()
    await open(wrapper)
    await press(wrapper, key)
    expect(month(wrapper)).toBe(label)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('los botones de mes retroceden y avanzan', async () => {
    const wrapper = render()
    await open(wrapper)
    const [previous, next] = wrapper.findAll('.cg-head button')
    await previous.trigger('click')
    expect(month(wrapper)).toBe('febrero de 2026')
    await next.trigger('click')
    await next.trigger('click')
    expect(month(wrapper)).toBe('abril de 2026')
  })

  it.each(['Enter', ' '])('la tecla %j elige el día enfocado, cierra y devuelve el foco', async (key) => {
    const wrapper = render()
    await open(wrapper)
    await press(wrapper, 'ArrowRight', key)
    expect(wrapper.emitted('update:modelValue')).toEqual([['2026-03-16']])
    expect(dialog(wrapper).exists()).toBe(false)
    expect(document.activeElement).toBe(trigger(wrapper).element)
  })

  it('al abrir enfoca el día y Escape cierra, avisa blur y devuelve el foco', async () => {
    const wrapper = render()
    await open(wrapper)
    expect((document.activeElement as HTMLElement).dataset.iso).toBe('2026-03-15')
    await escape()
    expect(dialog(wrapper).exists()).toBe(false)
    expect(wrapper.emitted('blur')).toHaveLength(1)
    expect(document.activeElement).toBe(trigger(wrapper).element)
  })

  it('Tab se queda dentro del calendario en los dos sentidos y no lo cierra', async () => {
    const wrapper = render()
    await open(wrapper)
    const panel = dialog(wrapper).element as HTMLElement
    const buttons = [...panel.querySelectorAll<HTMLButtonElement>('button')].filter((button) => button.tabIndex >= 0)
    const tab = async (shiftKey = false) => {
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true, bubbles: true })
      ;(document.activeElement as HTMLElement).dispatchEvent(event)
      await nextTick()
      return event.defaultPrevented
    }
    buttons.at(-1)!.focus()
    expect(await tab()).toBe(true)
    expect(document.activeElement).toBe(buttons[0])
    expect(await tab(true)).toBe(true)
    expect(document.activeElement).toBe(buttons.at(-1))
    expect(dialog(wrapper).exists()).toBe(true)
  })

  it('pulsar fuera cierra sin devolver el foco; dentro o en el disparador no', async () => {
    const wrapper = render()
    await open(wrapper)
    dialog(wrapper).element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    trigger(wrapper).element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(dialog(wrapper).exists()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(dialog(wrapper).exists()).toBe(false)
    expect(wrapper.emitted('blur')).toHaveLength(1)
    expect(document.activeElement).not.toBe(trigger(wrapper).element)
  })

  it('tras cerrar, pulsar fuera no vuelve a avisar blur', async () => {
    const wrapper = render()
    await open(wrapper)
    await open(wrapper)
    expect(dialog(wrapper).exists()).toBe(false)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })

  it('desmontar con el calendario abierto retira la escucha global', async () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const wrapper = render()
    await open(wrapper)
    const listener = add.mock.calls.find((call) => call[0] === 'pointerdown')![1]
    remove.mockClear()
    wrapper.unmount()
    expect(remove).toHaveBeenCalledWith('pointerdown', listener, true)
  })

  it('la flecha abajo sobre el disparador abre el calendario', async () => {
    const wrapper = render()
    await trigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    await flushPromises()
    expect(dialog(wrapper).exists()).toBe(true)
    expect(trigger(wrapper).attributes('aria-expanded')).toBe('true')
  })

  it('abre en el mes del valor, no en el de hoy, y lo marca como seleccionado', async () => {
    const wrapper = render({ modelValue: '2025-11-03' })
    await open(wrapper)
    expect([month(wrapper), focused(wrapper)]).toEqual(['noviembre de 2025', '3'])
    expect(day(wrapper, 3).attributes('aria-selected')).toBe('true')
    expect(day(wrapper, 4).attributes('aria-selected')).toBe('false')
    expect(day(wrapper, 3).classes()).toContain('is-edge')
    expect(day(wrapper, 3).attributes('aria-label')).toContain('3 de noviembre')
  })

  it('sin la prop today usa la fecha del sistema', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2031, 0, 5, 12))
    const wrapper = mount(NebulaDatePicker, { global: { stubs: { teleport: true } } })
    await open(wrapper)
    expect([month(wrapper), wrapper.find('.is-today').text()]).toEqual(['enero de 2031', '5'])
  })

  it('un clic emite ese día', async () => {
    const wrapper = render()
    await open(wrapper)
    await day(wrapper, 21).trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2026-03-21']])
  })

  it('el botón de hoy emite la fecha de hoy', async () => {
    const wrapper = render({ modelValue: '2026-01-02' })
    await open(wrapper)
    await wrapper.findAll('.cal footer button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2026-03-15']])
  })

  it('borrar emite vacío y cierra', async () => {
    const wrapper = render({ modelValue: '2026-01-02' })
    await open(wrapper)
    await wrapper.findAll('.cal footer button')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
    expect(dialog(wrapper).exists()).toBe(false)
  })

  it('con today antes del mínimo, el botón de hoy no elige y deja el foco en el calendario', async () => {
    const wrapper = render({ min: '2026-03-20' })
    await open(wrapper)
    await wrapper.findAll('.cal footer button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(dialog(wrapper).exists()).toBe(true)
  })

  it.each([
    [{ left: 100, top: 500, bottom: 700 }, '100px', '152px', 'bottom left'],
    [{ left: 5000, top: 100, bottom: 140 }, `${1024 - 340}px`, '148px', 'top left'],
    [{ left: 10, top: 200, bottom: 244 }, '10px', '252px', 'top left'],
    [{ left: 10, top: 900, bottom: 944 }, '10px', '420px', 'bottom left'],
  ])('coloca el calendario dentro del viewport %j', async (rect, left, top, origin) => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(768)
    const wrapper = render()
    placed(wrapper, rect)
    await open(wrapper)
    const style = popStyle(wrapper)
    expect([style.left, style.top, style.transformOrigin]).toEqual([left, top, origin])
  })

  it('en un viewport más bajo que el calendario lo limita en altura y lo deja desplazable', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(300)
    const wrapper = render()
    placed(wrapper, { left: 10, top: 100, bottom: 140 })
    await open(wrapper)
    expect(Number.parseFloat(popStyle(wrapper).maxHeight)).toBeLessThan(HEIGHT)
    expect(wrapper.find('.cal').exists()).toBe(true)
  })

  it('al desplazar la página vuelve a medir y sigue al campo', async () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(768)
    const wrapper = render()
    placed(wrapper, { left: 100, top: 100, bottom: 140 })
    await open(wrapper)
    const before = [popStyle(wrapper).left, popStyle(wrapper).top]
    placed(wrapper, { left: 200, top: 40, bottom: 80 })
    document.body.appendChild(document.createElement('div')).dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect([before, [popStyle(wrapper).left, popStyle(wrapper).top]]).toEqual([
      ['100px', '148px'],
      ['200px', '88px'],
    ])
  })

  it('al cerrar retira las escuchas de desplazamiento y tamaño', async () => {
    const removed = [vi.spyOn(document, 'removeEventListener'), vi.spyOn(window, 'removeEventListener')]
    const wrapper = render()
    await open(wrapper)
    removed.forEach((spy) => spy.mockClear())
    await escape()
    expect(removed[0].mock.calls.map((call) => call[0])).toContain('scroll')
    expect(removed[1].mock.calls.map((call) => call[0])).toContain('resize')
  })

  it.each(['abc', '2026-02-30', '2026-13-01', ''])('con today no parseable %j usa la fecha actual', async (today) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2031, 0, 5, 12))
    const wrapper = render({ today })
    await open(wrapper)
    expect([month(wrapper), wrapper.findAll('.cg-day').length, wrapper.find('.is-today').text(), focused(wrapper)]).toEqual(['enero de 2031', 31, '5', '5'])
    await press(wrapper, 'ArrowRight', 'Enter')
    await open(wrapper)
    await wrapper.findAll('.cal footer button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2031-01-06'], ['2031-01-05']])
  })

  it.each([
    [320, 16, '8px', '304px'],
    [320, 0, '8px', '304px'],
    [348, 16, '8px', '332px'],
    [360, 200, '20px', '332px'],
    [1024, 2, '8px', '332px'],
  ])('con un viewport de %i px y el disparador en x=%i el calendario queda dentro', async (viewport, left, x, width) => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(viewport)
    const wrapper = render()
    placed(wrapper, { left, top: 100, bottom: 140 })
    await open(wrapper)
    const style = (dialog(wrapper).element as HTMLElement).style
    expect([style.left, style.width]).toEqual([x, width])
  })

  it.each(['abc', '2026-02-29', '2026-02-30', '2026-13-01', '2026-03-10T10:00'])(
    'con el valor no parseable %j abre en el mes de hoy con la rejilla completa',
    async (modelValue) => {
      const wrapper = render({ modelValue, today: '2026-07-15' })
      await open(wrapper)
      expect([month(wrapper), wrapper.findAll('.cg-day').length]).toEqual(['julio de 2026', 31])
      expect(focused(wrapper)).toBe('15')
      await press(wrapper, 'ArrowRight', 'Enter')
      expect(wrapper.emitted('update:modelValue')).toEqual([['2026-07-16']])
    },
  )

  it.each([
    [{ error: 'Falta', success: 'Bien', hint: 'Ayuda' }, 'Falta', 'alert'],
    [{ success: 'Bien', hint: 'Ayuda' }, 'Bien', 'status'],
    [{ hint: 'Ayuda' }, 'Ayuda', undefined],
  ])('con %j muestra un solo mensaje por prioridad', (props, message, role) => {
    const wrapper = render(props)
    expect(wrapper.find('.n-field-note').text()).toBe(message)
    expect(wrapper.find('.n-field-note').attributes('role')).toBe(role)
  })

  it('con etiqueta obligatoria la asocia al disparador', () => {
    const wrapper = render({ label: 'Entrega', required: true })
    const label = wrapper.find('label')
    expect(trigger(wrapper).attributes('aria-labelledby')).toBe(`${label.attributes('id')} ${trigger(wrapper).find('.val').attributes('id')}`)
    expect(label.find('.req').exists()).toBe(true)
  })

  it('con valor muestra la fecha escrita en lugar del placeholder', () => {
    const wrapper = render({ modelValue: '2026-03-15' })
    expect(wrapper.find('.val').text()).toBe('15 de marzo de 2026')
    expect(wrapper.find('.val').classes()).not.toContain('ph')
  })

  it('el valor del disparador usa cifras tabulares', () => {
    expect(render({ modelValue: '2026-03-15' }).find('.val').classes()).toContain('n-num')
  })
})

describe('NebulaDatePicker aria-describedby propio', () => {
  it('sin mensaje ni prop externa no declara aria-describedby', () => {
    expect(trigger(render()).attributes('aria-describedby')).toBeUndefined()
  })

  it.each([{ error: 'Falta' }, { success: 'Bien' }, { hint: 'Ayuda' }])('con %j apunta a su mensaje', (props) => {
    const wrapper = render(props)
    const id = trigger(wrapper).attributes('aria-describedby')!
    expect(wrapper.find(`#${id}`).text()).not.toBe('')
  })

  it('concatena la prop externa antes del mensaje propio', () => {
    const wrapper = render({ describedBy: 'externo', hint: 'Ayuda' })
    const [external, own] = trigger(wrapper).attributes('aria-describedby')!.split(' ')
    expect(external).toBe('externo')
    expect(wrapper.find(`#${own}`).text()).toBe('Ayuda')
  })

  it('con solo la prop externa la conserva sin añadir otro id', () => {
    expect(trigger(render({ describedBy: 'externo' })).attributes('aria-describedby')).toBe('externo')
  })

  it('un id propio gobierna el del mensaje', () => {
    const wrapper = render({ id: 'entrega', hint: 'Ayuda' })
    expect(trigger(wrapper).attributes('aria-describedby')).toBe('entrega-m')
    expect(wrapper.find('#entrega-m').exists()).toBe(true)
  })

  it('invalid marca aria-invalid sin mensaje', () => {
    expect(trigger(render({ invalid: true })).attributes('aria-invalid')).toBe('true')
  })
})

describe('NebulaDatePicker formato regional', () => {
  const value = (wrapper: VueWrapper) => wrapper.find('.val').text()
  const dayLabel = (wrapper: VueWrapper, number: number) => day(wrapper, number).attributes('aria-label')

  it.each(['abc', '2026-02-29', '2026-02-30', '2026-13-01'])('el valor imposible %s muestra el placeholder en lugar de otra fecha', (modelValue) => {
    const wrapper = render({ modelValue })
    expect(value(wrapper)).toBe('Elegir fecha')
    expect(wrapper.find('.val').classes()).toContain('ph')
  })

  it('con un valor imposible respeta el placeholder propio', () => {
    expect(value(render({ modelValue: '2026-02-30', placeholder: 'Sin fecha' }))).toBe('Sin fecha')
  })

  it('una región desconocida cae a México y avisa una sola vez pese a los repintados', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    setRegion('us')
    const wrapper = render({ region: 'picker-xx' })
    await open(wrapper)
    await press(wrapper, 'PageDown', 'PageUp', 'ArrowRight')
    expect([headers(wrapper)[0], blanks(wrapper)]).toEqual(['L', 6])
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['mx', '2026-03-15', 6],
    ['us', '2026-03-15', 0],
    ['ca', '2026-03-15', 0],
    ['mx', '2026-06-10', 0],
    ['us', '2026-06-10', 1],
    ['mx', '2026-02-10', 6],
    ['us', '2026-08-10', 6],
  ])('en %s el mes de %s empieza tras %i huecos', async (region, modelValue, expected) => {
    const wrapper = render({ region, modelValue })
    await open(wrapper)
    expect(blanks(wrapper)).toBe(expected)
  })

  it.each([
    ['2028-02-29', 29, 'febrero de 2028'],
    ['2027-02-10', 28, 'febrero de 2027'],
  ])('el mes de %s tiene %i días en la región us', async (modelValue, days, label) => {
    const wrapper = render({ region: 'us', modelValue })
    await open(wrapper)
    expect([wrapper.findAll('.cg-day').length, month(wrapper)]).toEqual([days, label])
  })

  it('cruza el año con el teclado conservando el primer día de la región', async () => {
    const wrapper = render({ region: 'us', modelValue: '2026-12-31' })
    await open(wrapper)
    await press(wrapper, 'ArrowRight')
    expect([month(wrapper), focused(wrapper), blanks(wrapper)]).toEqual(['enero de 2027', '1', 5])
    await press(wrapper, 'Enter')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2027-01-01']])
  })

  it('cambiar la región activa con el calendario abierto reordena cabecera y rejilla sin mover el foco ni el mes', async () => {
    const wrapper = render({ modelValue: '2026-03-10' })
    await open(wrapper)
    const snapshot = () => [headers(wrapper).join(''), blanks(wrapper), focused(wrapper), month(wrapper)]
    const seen = [snapshot()]
    setRegion('us')
    await nextTick()
    seen.push(snapshot())
    setRegion('mx')
    await nextTick()
    seen.push(snapshot())
    expect(seen).toEqual([
      ['LMMJVSD', 6, '10', 'marzo de 2026'],
      ['DLMMJVS', 0, '10', 'marzo de 2026'],
      ['LMMJVSD', 6, '10', 'marzo de 2026'],
    ])
  })

  it('la prop region prevalece sobre la activa, la sigue y al retirarse vuelve a la activa', async () => {
    setRegion('mx')
    const wrapper = render({ region: 'us' })
    await open(wrapper)
    expect([headers(wrapper)[0], regionState.active]).toEqual(['D', 'mx'])
    await wrapper.setProps({ region: 'mx' })
    expect(headers(wrapper)[0]).toBe('L')
    setRegion('us')
    await wrapper.setProps({ region: undefined })
    expect(headers(wrapper)[0]).toBe('D')
  })

  it('en inglés la región us ordena los días desde domingo', async () => {
    setLocale('en')
    const wrapper = render({ region: 'us' })
    await open(wrapper)
    expect(headers(wrapper)).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
  })

  it.each([
    ['us', 'en', 'November 20, 2026', 'November 2026', 'Friday, November 20, 2026'],
    ['us', 'es', '20 de noviembre de 2026', 'noviembre de 2026', 'viernes, 20 de noviembre de 2026'],
    ['mx', 'en', 'November 20, 2026', 'November 2026', 'Friday, November 20, 2026'],
  ] as const)('en %s con idioma %s escribe fecha, mes y día', async (region, lang, shown, label, cell) => {
    setLocale(lang)
    const wrapper = render({ region, modelValue: '2026-11-20' })
    await open(wrapper)
    expect([value(wrapper), month(wrapper), dayLabel(wrapper, 20)]).toEqual([shown, label, cell])
  })

  it('el idioma de la instancia inyectada gobierna las fechas aunque el global sea otro', async () => {
    const wrapper = render({ modelValue: '2026-11-20' }, provideI18n(createI18n({ locale: 'en' })))
    await open(wrapper)
    expect([value(wrapper), month(wrapper), dayLabel(wrapper, 20)]).toEqual(['November 20, 2026', 'November 2026', 'Friday, November 20, 2026'])
  })

  it('una región registrada por la aplicación se aplica por prop', async () => {
    registerRegion({ id: 'picker-co', locale: 'es-CO', currency: 'COP', firstDayOfWeek: 0 })
    const wrapper = render({ region: 'picker-co', modelValue: '2026-11-20' })
    await open(wrapper)
    expect([value(wrapper), headers(wrapper)[0]]).toEqual(['20 de noviembre de 2026', 'd'])
  })
})

describe('NebulaDatePicker foco tras un día deshabilitado', () => {
  it('el clic deja el foco en el calendario y Escape sigue cerrando', async () => {
    const wrapper = render({ min: '2026-03-15' })
    await open(wrapper)
    const blocked = day(wrapper, 10).element as HTMLButtonElement
    blocked.focus()
    await day(wrapper, 10).trigger('click')
    expect(dialog(wrapper).exists()).toBe(true)
    await escape()
    expect(dialog(wrapper).exists()).toBe(false)
  })
})

describe('NebulaDatePicker nunca cubre su campo', () => {
  it('sin sitio a ningún lado se recorta y su desplazamiento interno no lo recoloca', async () => {
    vi.stubGlobal('innerHeight', 500)
    const wrapper = render()
    placed(wrapper, { left: 10, top: 200, bottom: 244 })
    await open(wrapper)
    expect(popStyle(wrapper).top).toBe('252px')
    const rect = vi.spyOn(trigger(wrapper).element, 'getBoundingClientRect')
    dialog(wrapper).element.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(rect).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})

describe('NebulaDatePicker densidad', () => {
  const GRID = 'components/internal/CalendarGrid.vue'

  it.each([
    ['max-width', 'var(--day-size)'],
    ['min-width', 'var(--tap)'],
    ['min-height', 'var(--tap)'],
    ['font-variant-numeric', 'tabular-nums'],
  ])('las celdas de día declaran %s con %s', (property, value) => {
    expect(declaredIn(GRID, '.cg-day', property)).toBe(value)
  })

  it('el calendario usa el calendario compartido y las capas', async () => {
    const wrapper = render()
    await open(wrapper)
    expect(wrapper.find('.cg').exists()).toBe(true)
    expect(day(wrapper, 10).classes()).toContain('cg-day')
  })
})

describe('NebulaDatePicker dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() => h(NebulaDatePicker, { label: 'Fecha', today: '2026-03-15' }))
    node('.is-date button.control')!.click()
    await flushPromises()
    expect(levelOf(node('.cal')!)).toBeGreaterThan(dialogLevel())
    await escape()
    expect(node('.cal')).toBeNull()
    expect(open.value).toBe(true)
    await escape()
    expect(open.value).toBe(false)
    view.unmount()
  })
})
