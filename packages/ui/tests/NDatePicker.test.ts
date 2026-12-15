import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, h } from 'vue'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import NDatePicker from '../src/components/NDatePicker.vue'
import { createI18n, extendDictionary, setLocale } from '../src/utils/i18n'
import { es } from '../src/utils/i18n/es'
import { registerRegion, regionState, setRegion } from '../src/utils/region'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { topLevelRules } from './support/css-rules'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)

const natural = (node: HTMLElement) => 162 + 42 * Math.ceil((node.querySelector('[role=grid]')!.children.length - 7) / 7)

beforeEach(() => {
  setLocale('es')
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('cal') ? Math.min(natural(this), Number.parseFloat(this.style.maxHeight)) : 0
    },
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  extendDictionary('es', { 'nebula.datepicker.weekdays': es['nebula.datepicker.weekdays'] })
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
  delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight
})

const render = (props: Record<string, unknown> = {}, provide: Record<symbol, unknown> = {}) =>
  mount(NDatePicker, { props: { today: '2026-03-15', ...props }, attachTo: document.body, global: { stubs: { teleport: true }, provide } })
const trigger = (wrapper: VueWrapper) => wrapper.find('button.control')
const dialog = (wrapper: VueWrapper) => wrapper.find('[role=dialog]')
const open = async (wrapper: VueWrapper) => {
  await trigger(wrapper).trigger('click')
  await flushPromises()
}
const popStyle = (wrapper: VueWrapper) => (dialog(wrapper).element as HTMLElement).style
const headers = (wrapper: VueWrapper) => wrapper.findAll('[role=columnheader]').map((node) => node.text())
const footer = (wrapper: VueWrapper) => wrapper.findAll('.cal footer button').map((node) => node.text())
const navigation = (wrapper: VueWrapper) => wrapper.findAll('.cal header button').map((node) => node.attributes('aria-label'))
const day = (wrapper: VueWrapper, number: number) => wrapper.findAll('[role=gridcell]').find((node) => node.text() === String(number))!
const focused = (wrapper: VueWrapper) => wrapper.find('.d.foc').text()
const month = (wrapper: VueWrapper) => wrapper.find('.ml').text()
const press = (wrapper: VueWrapper, ...keys: string[]) =>
  keys.reduce<Promise<unknown>>((chain, key) => chain.then(() => dialog(wrapper).trigger('keydown', { key })), Promise.resolve())
const placed = (wrapper: VueWrapper, rect: Partial<DOMRect>) => {
  trigger(wrapper).element.getBoundingClientRect = () => rect as DOMRect
}

const sheet = topLevelRules(readFileSync(resolve(__dirname, '../src/components/NDatePicker.vue'), 'utf8').split('<style scoped>')[1].split('</style>')[0])
const declared = (element: Element, property: string) =>
  sheet
    .filter((rule) => rule.declarations.has(property) && rule.selectors.some((selector) => element.matches(selector)))
    .at(-1)
    ?.declarations.get(property)

describe('NDatePicker textos', () => {
  it('sin Provider habla español igual que antes', async () => {
    const wrapper = render({ modelValue: '' })
    expect(wrapper.find('.val').text()).toBe('Elegir fecha')
    await open(wrapper)
    expect(dialog(wrapper).attributes('aria-label')).toBe('Calendario, marzo de 2026')
    expect(navigation(wrapper)).toEqual(['Mes anterior', 'Mes siguiente'])
    expect(headers(wrapper)).toEqual(['L', 'M', 'X', 'J', 'V', 'S', 'D'])
    expect(footer(wrapper)).toEqual(['Hoy'])
  })

  it.each(['Cuándo', '', '$& {month}'])('el placeholder propio %j prevalece sobre el traducido', (placeholder) => {
    setLocale('en')
    expect(render({ placeholder }).find('.val').text()).toBe(placeholder)
  })

  it('cambiar de idioma con el calendario abierto actualiza todos sus textos', async () => {
    const wrapper = render({ modelValue: '2026-03-10' })
    await open(wrapper)
    expect(footer(wrapper)).toEqual(['Hoy', 'Borrar'])
    setLocale('en')
    await nextTick()
    expect(dialog(wrapper).attributes('aria-label')).toMatch(/^Calendar, /)
    expect(navigation(wrapper)).toEqual(['Previous month', 'Next month'])
    expect(headers(wrapper)).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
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

  it('días personalizados repetidos se pintan los siete sin avisos de claves duplicadas', async () => {
    const warn = vi.spyOn(console, 'warn')
    extendDictionary('es', { 'nebula.datepicker.weekdays': 'S,M,T,W,T,F,S' })
    const wrapper = render()
    await open(wrapper)
    expect(headers(wrapper)).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S'])
    expect(warn).not.toHaveBeenCalled()
  })

  it('todos los textos propios salen del servicio, con sus parámetros', async () => {
    const empty = render({}, provideI18n(echoI18n))
    expect(empty.find('.val').text()).toBe('⟦nebula.datepicker.placeholder⟧')
    const wrapper = render({ modelValue: '2026-03-10' }, provideI18n(echoI18n))
    await open(wrapper)
    expect(dialog(wrapper).attributes('aria-label')).toBe('⟦nebula.datepicker.calendar {"month":"marzo de 2026"}⟧')
    expect(navigation(wrapper)).toEqual(['⟦nebula.datepicker.prevMonth⟧', '⟦nebula.datepicker.nextMonth⟧'])
    expect(headers(wrapper)).toEqual(['⟦1⟧', '⟦2⟧', '⟦3⟧', '⟦4⟧', '⟦5⟧', '⟦6⟧', '⟦0⟧'])
    expect(footer(wrapper)).toEqual(['⟦nebula.datepicker.today⟧', '⟦nebula.datepicker.clear⟧'])
  })
})

describe('NDatePicker comportamiento', () => {
  it('deshabilitado no abre ni con clic ni con flecha abajo', async () => {
    const wrapper = render({ disabled: true })
    trigger(wrapper).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await open(wrapper)
    expect(dialog(wrapper).exists()).toBe(false)
  })

  it('un día anterior al mínimo está deshabilitado y no se elige con clic ni teclado', async () => {
    const wrapper = render({ min: '2026-03-15', modelValue: '2026-03-15' })
    await open(wrapper)
    expect([day(wrapper, 14).attributes('aria-disabled'), day(wrapper, 15).attributes('aria-disabled')]).toEqual(['true', 'false'])
    expect([day(wrapper, 14).classes('off'), day(wrapper, 15).classes('off')]).toEqual([true, false])
    await day(wrapper, 14).trigger('click')
    await press(wrapper, 'ArrowLeft', 'Enter')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(dialog(wrapper).exists()).toBe(true)
  })

  it('un mes que empieza en domingo deja seis huecos y completa semanas', async () => {
    const wrapper = render()
    await open(wrapper)
    const cells = [...wrapper.find('[role=grid]').element.children].slice(7)
    expect(cells).toHaveLength(42)
    expect(cells.findIndex((node) => node.textContent === '1')).toBe(6)
    expect(wrapper.findAll('[role=gridcell]')).toHaveLength(31)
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

  it('cruzar al mismo mes de otro año cambia la vista', async () => {
    const wrapper = render()
    await open(wrapper)
    for (let step = 0; step < 12; step++) await press(wrapper, 'PageDown')
    expect(month(wrapper)).toBe('marzo de 2027')
    await press(wrapper, 'ArrowRight')
    expect(month(wrapper)).toBe('marzo de 2026')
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
    const [previous, next] = wrapper.findAll('.cal header button')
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

  it('al abrir enfoca el calendario y Escape lo cierra, avisa blur y devuelve el foco', async () => {
    const wrapper = render()
    await open(wrapper)
    expect(document.activeElement).toBe(dialog(wrapper).element)
    await press(wrapper, 'Escape')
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
    expect(await tab()).toBe(true)
    expect(document.activeElement).toBe(buttons[0])
    expect(await tab(true)).toBe(true)
    expect(document.activeElement).toBe(buttons.at(-1))
    expect(await tab()).toBe(true)
    expect(document.activeElement).toBe(buttons[0])
    expect(await tab()).toBe(false)
    expect(dialog(wrapper).exists()).toBe(true)
  })

  it('Enter sobre un botón de la cabecera no elige el día enfocado', async () => {
    const wrapper = render()
    await open(wrapper)
    const header = dialog(wrapper).find('header button')
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true })
    header.element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it.each([
    ['ArrowLeft', true],
    ['a', false],
    ['Shift', false],
  ])('la tecla %s bloquea el comportamiento nativo: %s', async (key, prevented) => {
    const wrapper = render()
    await open(wrapper)
    const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true })
    const failure = vi.spyOn(console, 'warn')
    dialog(wrapper).element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(prevented)
    expect(dialog(wrapper).exists()).toBe(true)
    expect(failure).not.toHaveBeenCalled()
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
    expect(dialog(wrapper).exists()).toBe(true)
    expect(trigger(wrapper).attributes('aria-expanded')).toBe('true')
  })

  it('abre en el mes del valor, no en el de hoy, y lo marca como seleccionado', async () => {
    const wrapper = render({ modelValue: '2025-11-03' })
    await open(wrapper)
    expect([month(wrapper), focused(wrapper)]).toEqual(['noviembre de 2025', '3'])
    expect(day(wrapper, 3).attributes('aria-selected')).toBe('true')
    expect(day(wrapper, 4).attributes('aria-selected')).toBe('false')
    expect(day(wrapper, 3).classes()).toContain('sel')
    expect(day(wrapper, 3).attributes('aria-label')).toContain('3 de noviembre')
  })

  it('sin la prop today usa la fecha del sistema', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2031, 0, 5, 12))
    const wrapper = mount(NDatePicker, { global: { stubs: { teleport: true } } })
    await open(wrapper)
    expect([month(wrapper), wrapper.find('.d.today').text()]).toEqual(['enero de 2031', '5'])
  })

  it('pasar el puntero mueve el foco y un clic emite ese día', async () => {
    const wrapper = render()
    await open(wrapper)
    await day(wrapper, 20).trigger('pointerenter')
    expect(focused(wrapper)).toBe('20')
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

  it.each([
    [{ left: 100, top: 500, bottom: 700 }, '100px', '78px', 'bottom left', '484px'],
    [{ left: 5000, top: 100, bottom: 140 }, `${1024 - 340}px`, '148px', 'top left', '612px'],
    [{ left: 10, top: 200, bottom: 244 }, '10px', '252px', 'top left', '508px'],
    [{ left: 10, top: 420, bottom: 464 }, '10px', '8px', 'bottom left', '404px'],
    [{ left: 10, top: 300, bottom: 344 }, '10px', '352px', 'top left', '408px'],
    [{ left: 10, top: -300, bottom: -256 }, '10px', '8px', 'top left', '752px'],
    [{ left: 10, top: 900, bottom: 944 }, '10px', '346px', 'bottom left', '752px'],
  ])('coloca el calendario dentro del viewport según su altura real %j', async (rect, left, top, origin, maxHeight) => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(768)
    const wrapper = render()
    placed(wrapper, rect)
    await open(wrapper)
    const style = popStyle(wrapper)
    expect([style.left, style.top, style.transform, style.transformOrigin, style.maxHeight]).toEqual([left, top, '', origin, maxHeight])
  })

  it.each([
    ['cabe justo abajo aunque arriba haya más espacio', 1400, { left: 10, top: 926, bottom: 970 }, '978px', 'top left'],
    ['no cabe abajo y hay el mismo espacio a ambos lados', 768, { left: 10, top: 362, bottom: 406 }, '414px', 'top left'],
  ])('cuando %s prefiere colocarse hacia abajo', async (_, height, rect, top, origin) => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(height)
    const wrapper = render()
    placed(wrapper, rect)
    await open(wrapper)
    expect([popStyle(wrapper).top, popStyle(wrapper).transformOrigin]).toEqual([top, origin])
  })

  it('en un viewport más bajo que el calendario lo limita en altura y lo deja desplazable', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(300)
    const wrapper = render()
    placed(wrapper, { left: 10, top: 100, bottom: 140 })
    await open(wrapper)
    expect([popStyle(wrapper).top, popStyle(wrapper).maxHeight]).toEqual(['148px', '144px'])
    expect(declared(dialog(wrapper).element, 'overflow-y')).toBe('auto')
  })

  it('al cambiar de mes vuelve a medir y recoloca el calendario abierto hacia arriba', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(768)
    const wrapper = render()
    placed(wrapper, { left: 10, top: 500, bottom: 700 })
    await open(wrapper)
    const tops = [popStyle(wrapper).top]
    for (const key of ['PageDown', 'PageUp']) {
      await press(wrapper, key)
      await flushPromises()
      tops.push(popStyle(wrapper).top)
    }
    expect(tops).toEqual(['78px', '120px', '78px'])
  })

  it.each([
    [
      'desplazamiento de un contenedor',
      () => {
        const pane = document.body.appendChild(document.createElement('div'))
        pane.dispatchEvent(new Event('scroll'))
      },
    ],
    [
      'cambio de tamaño de la ventana',
      () => {
        window.dispatchEvent(new Event('resize'))
      },
    ],
  ])('sigue al campo tras un %s', async (_, fire) => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(768)
    const wrapper = render()
    placed(wrapper, { left: 100, top: 100, bottom: 140 })
    await open(wrapper)
    const before = [popStyle(wrapper).left, popStyle(wrapper).top]
    placed(wrapper, { left: 200, top: 40, bottom: 80 })
    fire()
    await flushPromises()
    expect([before, [popStyle(wrapper).left, popStyle(wrapper).top]]).toEqual([
      ['100px', '148px'],
      ['200px', '88px'],
    ])
  })

  it.each([
    [
      'cerrar',
      async (wrapper: VueWrapper) => {
        await press(wrapper, 'Escape')
      },
    ],
    [
      'desmontar',
      async (wrapper: VueWrapper) => {
        wrapper.unmount()
      },
    ],
  ])('al %s retira las escuchas de desplazamiento y tamaño', async (_, leave) => {
    const added = [vi.spyOn(document, 'addEventListener'), vi.spyOn(window, 'addEventListener')]
    const removed = [vi.spyOn(document, 'removeEventListener'), vi.spyOn(window, 'removeEventListener')]
    const wrapper = render()
    await open(wrapper)
    const scroll = added[0].mock.calls.find((call) => call[0] === 'scroll')
    const size = added[1].mock.calls.find((call) => call[0] === 'resize')
    expect([scroll?.[2], typeof size?.[1]]).toEqual([true, 'function'])
    removed.forEach((spy) => spy.mockClear())
    await leave(wrapper)
    expect(removed[0]).toHaveBeenCalledWith('scroll', scroll![1], true)
    expect(removed[1]).toHaveBeenCalledWith('resize', size![1])
  })

  it.each([
    ['hoy', { today: '2026-03-15' }, 'today'],
    ['el día seleccionado', { today: '2026-03-02', modelValue: '2026-03-15' }, 'sel'],
  ])('el anillo de foco se ve sobre %s', async (_, props, state) => {
    const wrapper = render(props)
    await open(wrapper)
    await press(wrapper, 'ArrowRight', 'ArrowLeft')
    const target = day(wrapper, 15)
    expect(target.classes()).toEqual(expect.arrayContaining(['foc', state]))
    expect(declared(target.element, 'outline')).toBe('2.5px solid var(--focus)')
    expect(declared(day(wrapper, 20).element, 'outline')).toBeUndefined()
  })

  it.each(['abc', '2026-02-30', '2026-13-01', ''])('con today no parseable %j usa la fecha actual', async (today) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2031, 0, 5, 12))
    const wrapper = render({ today })
    await open(wrapper)
    expect([month(wrapper), wrapper.findAll('[role=gridcell]').length, wrapper.find('.d.today').text(), focused(wrapper)]).toEqual([
      'enero de 2031',
      31,
      '5',
      '5',
    ])
    await press(wrapper, 'ArrowRight', 'Enter')
    await open(wrapper)
    await wrapper.findAll('.cal footer button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2031-01-06'], ['2031-01-05']])
  })

  it.each([
    [320, 16, '8px', '304px'],
    [320, 0, '8px', '304px'],
    [340, 16, '8px', '324px'],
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
      expect([month(wrapper), wrapper.findAll('[role=gridcell]').length]).toEqual(['julio de 2026', 31])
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
})

describe('NDatePicker formato regional', () => {
  const blanks = (wrapper: VueWrapper) => [...wrapper.find('[role=grid]').element.children].slice(7).findIndex((node) => node.textContent === '1')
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
  ])('en %s el mes de %s empieza tras %i huecos y la rejilla completa semanas', async (region, modelValue, expected) => {
    const wrapper = render({ region, modelValue })
    await open(wrapper)
    expect(blanks(wrapper)).toBe(expected)
    expect((wrapper.find('[role=grid]').element.children.length - 7) % 7).toBe(0)
  })

  it.each([
    ['2028-02-29', 29, 'febrero de 2028'],
    ['2027-02-10', 28, 'febrero de 2027'],
  ])('el mes de %s tiene %i días en la región us', async (modelValue, days, label) => {
    const wrapper = render({ region: 'us', modelValue })
    await open(wrapper)
    expect([wrapper.findAll('[role=gridcell]').length, month(wrapper)]).toEqual([days, label])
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
      ['LMXJVSD', 6, '10', 'marzo de 2026'],
      ['DLMXJVS', 0, '10', 'marzo de 2026'],
      ['LMXJVSD', 6, '10', 'marzo de 2026'],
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
    expect(headers(wrapper)).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
  })

  it.each([
    ['us', 'en', 'November 20, 2026', 'November 2026', 'Friday, November 20'],
    ['us', 'es', '20 de noviembre de 2026', 'noviembre de 2026', 'viernes, 20 de noviembre'],
    ['mx', 'en', 'November 20, 2026', 'November 2026', 'Friday, November 20'],
  ] as const)('en %s con idioma %s escribe fecha, mes y día', async (region, lang, shown, label, cell) => {
    setLocale(lang)
    const wrapper = render({ region, modelValue: '2026-11-20' })
    await open(wrapper)
    expect([value(wrapper), month(wrapper), dayLabel(wrapper, 20)]).toEqual([shown, label, cell])
  })

  it('el idioma de la instancia inyectada gobierna las fechas aunque el global sea otro', async () => {
    const wrapper = render({ modelValue: '2026-11-20' }, provideI18n(createI18n({ locale: 'en' })))
    await open(wrapper)
    expect([value(wrapper), month(wrapper), dayLabel(wrapper, 20)]).toEqual(['November 20, 2026', 'November 2026', 'Friday, November 20'])
  })

  it('una región registrada por la aplicación se aplica por prop', async () => {
    registerRegion({ id: 'picker-co', locale: 'es-CO', currency: 'COP', firstDayOfWeek: 0 })
    const wrapper = render({ region: 'picker-co', modelValue: '2026-11-20' })
    await open(wrapper)
    expect([value(wrapper), headers(wrapper)[0]]).toEqual(['20 de noviembre de 2026', 'D'])
  })

  it('con México y español el texto es el mismo que antes de la región', async () => {
    const wrapper = render({ modelValue: '2026-11-20' })
    await open(wrapper)
    const date = new Date(2026, 10, 20, 12)
    expect([value(wrapper), month(wrapper), dayLabel(wrapper, 20)]).toEqual([
      date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }),
      date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
      date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }),
    ])
  })
})

describe('NDatePicker foco tras un día deshabilitado', () => {
  it('el clic deja el foco en el calendario y Escape sigue cerrando', async () => {
    const wrapper = render({ min: '2026-03-15' })
    await open(wrapper)
    const blocked = day(wrapper, 10).element as HTMLButtonElement
    blocked.focus()
    await day(wrapper, 10).trigger('click')
    expect(document.activeElement).toBe(dialog(wrapper).element)
    await press(wrapper, 'PageDown', 'Escape')
    expect(dialog(wrapper).exists()).toBe(false)
  })
})

describe('NDatePicker nunca cubre su campo', () => {
  it('sin sitio a ningún lado se recorta y su desplazamiento interno no lo recoloca', async () => {
    vi.stubGlobal('innerHeight', 500)
    const wrapper = render()
    placed(wrapper, { left: 10, top: 200, bottom: 244 })
    await open(wrapper)
    expect(popStyle(wrapper).top).toBe('252px')
    expect(popStyle(wrapper).maxHeight).toBe('240px')
    const rect = vi.spyOn(trigger(wrapper).element, 'getBoundingClientRect')
    dialog(wrapper).element.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(rect).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('el teclado mantiene a la vista el día enfocado', async () => {
    const wrapper = render()
    await open(wrapper)
    const seen: string[] = []
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      seen.push(this.textContent!.trim())
    }
    await press(wrapper, 'ArrowDown')
    await flushPromises()
    expect(seen).toEqual(['22'])
  })
})

describe('NDatePicker dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() => h(NDatePicker, { label: 'Fecha', today: '2026-03-15' }))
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
