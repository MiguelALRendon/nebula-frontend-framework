import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaSlider from '../src/components/NebulaSlider.vue'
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

const RAIL = { left: 0, width: 200 }

function slider(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}, rail: { left: number; width: number } = RAIL) {
  wrapper = mount(NebulaSlider, {
    props: {
      label: 'Descuento',
      modelValue: 0,
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as number }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  wrapper.find('.sl-lane').element.getBoundingClientRect = () => ({
    ...rail,
    top: 0,
    right: rail.left + rail.width,
    bottom: 20,
    height: 20,
    x: rail.left,
    y: 0,
    toJSON: () => ({}),
  })
  return wrapper
}
const thumb = (w: VueWrapper) => w.find('[role=slider]')
const move = (clientX: number) => window.dispatchEvent(new MouseEvent('pointermove', { clientX, buttons: 1 }))
const release = () => window.dispatchEvent(new MouseEvent('pointerup'))
const emitted = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])

describe('NebulaSlider bloqueos', () => {
  it('deshabilitado ignora el teclado', async () => {
    const w = slider({ disabled: true })
    await thumb(w).trigger('keydown', { key: 'ArrowRight' })
    await thumb(w).trigger('keydown', { key: 'End' })
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toBeUndefined()
  })

  it('deshabilitado ignora el puntero sobre el riel, la perilla y las marcas', async () => {
    const w = slider({ disabled: true, marks: true, step: 25 })
    await w.find('.sl-track').trigger('pointerdown', { clientX: 100 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    await w.find('.sl-mark').trigger('click')
    move(150)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toBeUndefined()
  })

  it('deshabilitado sale del orden de tabulación y lo declara', () => {
    const w = slider({ disabled: true })
    expect(thumb(w).attributes('tabindex')).toBe('-1')
    expect(thumb(w).attributes('aria-disabled')).toBe('true')
    expect(w.classes()).toContain('is-disabled')
  })

  it('habilitado queda en el orden de tabulación y no declara aria-disabled', () => {
    const w = slider()
    expect(thumb(w).attributes('tabindex')).toBe('0')
    expect(thumb(w).attributes('aria-disabled')).toBeUndefined()
  })

  it.each(['Tab', 'Enter', ' ', 'Escape', 'a'])('la tecla %s no emite ni se cancela', async (key) => {
    const w = slider({ modelValue: 5 })
    const event = new KeyboardEvent('keydown', { key, cancelable: true })
    thumb(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('una flecha cancela el desplazamiento de la página', () => {
    const w = slider({ modelValue: 5 })
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true })
    thumb(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })
})

describe('NebulaSlider valores extremos', () => {
  it('con mínimo igual al máximo la perilla queda en 0 % y las flechas no emiten', async () => {
    const w = slider({ min: 5, max: 5, modelValue: 5 })
    expect(thumb(w).attributes('style')).toContain('left: 0%')
    expect(thumb(w).attributes('aria-valuemax')).toBe('5')
    await thumb(w).trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('con mínimo mayor que el máximo se comporta como el mínimo', () => {
    const w = slider({ min: 10, max: 2, modelValue: 99 })
    expect(thumb(w).attributes('aria-valuenow')).toBe('10')
    expect(thumb(w).attributes('aria-valuemax')).toBe('10')
  })

  it.each([0, -2])('con paso %s las flechas mueven una unidad sin ajustar', async (step) => {
    const w = slider({ step, modelValue: 5.5 })
    await thumb(w).trigger('keydown', { key: 'ArrowRight' })
    expect(emitted(w)).toEqual([6.5])
  })

  it('un valor fuera de rango se muestra recortado sin emitir', () => {
    const w = slider({ modelValue: 500, min: 0, max: 100 })
    expect(thumb(w).attributes('aria-valuenow')).toBe('100')
    expect(thumb(w).attributes('style')).toContain('left: 100%')
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('un valor por debajo del mínimo se muestra en el mínimo', () => {
    expect(thumb(slider({ modelValue: -5, min: 0 })).attributes('aria-valuenow')).toBe('0')
  })

  it('un modelo que no es número parte del mínimo', () => {
    const w = slider({ modelValue: Number.NaN, min: 3 })
    expect(thumb(w).attributes('aria-valuenow')).toBe('3')
  })

  it('un riel de ancho cero no emite al pulsar ni al arrastrar', async () => {
    const w = slider({}, {}, { left: 0, width: 0 })
    await w.find('.sl-track').trigger('pointerdown', { clientX: 100 })
    move(150)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })
})

describe('NebulaSlider arrastre', () => {
  it('arrastrar fuera del riel recorta al máximo y al mínimo', async () => {
    const w = slider({ modelValue: 50 })
    await thumb(w).trigger('pointerdown', { clientX: 100 })
    move(9999)
    await w.vm.$nextTick()
    move(-9999)
    release()
    expect(emitted(w)).toEqual([100, 0])
  })

  it('arrastrar no vuelve a emitir el mismo valor', async () => {
    const w = slider({ modelValue: 50 })
    await thumb(w).trigger('pointerdown', { clientX: 100 })
    move(100)
    move(100.4)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('después de soltar el puntero ya no se mueve', async () => {
    const w = slider({ modelValue: 0 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    release()
    move(150)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('cancelar el puntero también termina el arrastre', async () => {
    const w = slider({ modelValue: 0 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    window.dispatchEvent(new MouseEvent('pointercancel'))
    move(150)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toHaveLength(1)
  })

  it('al desmontar durante un arrastre se quitan los escuchas', async () => {
    const w = slider({ modelValue: 0 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    w.unmount()
    wrapper = undefined
    move(150)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toBeUndefined()
  })

  it('change se emite una sola vez al soltar con el último valor', async () => {
    const w = slider({ modelValue: 0 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    move(50)
    await w.vm.$nextTick()
    move(150)
    expect(w.emitted().change).toBeUndefined()
    release()
    expect(w.emitted().change).toEqual([[75]])
  })

  it('al soltar sin haber movido emite change con el valor actual', async () => {
    const w = slider({ modelValue: 40 })
    await thumb(w).trigger('pointerdown', { clientX: 80 })
    release()
    expect(w.emitted().change).toEqual([[40]])
  })

  it('pulsar el riel mueve la perilla al punto y enfoca', async () => {
    const w = slider({ modelValue: 0 })
    await w.find('.sl-track').trigger('pointerdown', { clientX: 150 })
    expect(emitted(w)).toEqual([75])
    expect(document.activeElement).toBe(thumb(w).element)
    release()
  })

  it('pulsar la perilla enfoca y no mueve el valor', async () => {
    const w = slider({ modelValue: 20 })
    await thumb(w).trigger('pointerdown', { clientX: 150 })
    expect(emitted(w)).toBeUndefined()
    expect(document.activeElement).toBe(thumb(w).element)
    release()
  })

  it('el riel respeta el paso al arrastrar', async () => {
    const w = slider({ modelValue: 0, step: 10 })
    await w.find('.sl-track').trigger('pointerdown', { clientX: 62 })
    release()
    expect(emitted(w)).toEqual([30])
  })
})

describe('NebulaSlider teclado y marcas', () => {
  it('con min 0, max 10 y paso 2 la flecha derecha desde 0 da 2 y End da 10', async () => {
    const w = slider({ min: 0, max: 10, step: 2 })
    await thumb(w).trigger('keydown', { key: 'ArrowRight' })
    expect(emitted(w)).toEqual([2])
    await thumb(w).trigger('keydown', { key: 'End' })
    expect(emitted(w)).toEqual([2, 10])
    expect(w.emitted().change).toEqual([[2], [10]])
  })

  it('Home, PageUp y PageDown actúan sobre el valor actual', async () => {
    const w = slider({ min: 0, max: 100, step: 1, modelValue: 30 })
    await thumb(w).trigger('keydown', { key: 'PageUp' })
    expect(emitted(w)).toEqual([40])
    await thumb(w).trigger('keydown', { key: 'PageDown' })
    expect(emitted(w)).toEqual([40, 30])
    await thumb(w).trigger('keydown', { key: 'Home' })
    expect(emitted(w)).toEqual([40, 30, 0])
  })

  it('una flecha en el extremo no emite update pero sí confirma con change', async () => {
    const w = slider({ modelValue: 100 })
    await thumb(w).trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toEqual([[100]])
  })

  it('la marca 6 fija 6 y confirma', async () => {
    const w = slider({ min: 0, max: 10, step: 2, marks: true })
    const marks = w.findAll('.sl-mark')
    expect(marks).toHaveLength(6)
    await marks[3].trigger('click')
    expect(emitted(w)).toEqual([6])
    expect(w.emitted().change).toEqual([[6]])
  })

  it('una marca fuera del paso se ajusta al paso', async () => {
    const w = slider({ min: 0, max: 100, step: 10, marks: [{ value: 33, label: 'Casi' }] })
    await w.find('.sl-mark').trigger('click')
    expect(emitted(w)).toEqual([30])
  })

  it('pulsar una marca no inicia un arrastre del riel', async () => {
    const w = slider({ marks: true, step: 25, modelValue: 0 })
    await w.findAll('.sl-mark')[2].trigger('pointerdown', { clientX: 100 })
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    move(200)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('las marcas con etiqueta muestran el rótulo con cifras tabulares y reservan espacio', () => {
    const w = slider({ marks: [{ value: 0, label: 'Nada' }, { value: 100 }] })
    expect(w.findAll('.sl-mark-label')).toHaveLength(1)
    expect(w.find('.sl-mark-label').text()).toBe('Nada')
    expect(w.find('.sl-mark-label').classes()).toContain('n-num')
    expect(w.classes()).toContain('has-labels')
  })

  it('sin etiquetas no reserva espacio', () => {
    expect(slider({ marks: true }).classes()).not.toContain('has-labels')
  })

  it('las marcas son decorativas para el lector de pantalla y se colocan por porcentaje', () => {
    const w = slider({ marks: [{ value: 25 }] })
    const mark = w.find('.sl-mark')
    expect(mark.attributes('aria-hidden')).toBe('true')
    expect(mark.attributes('style')).toContain('left: 25%')
  })
})

describe('NebulaSlider textos y formato regional', () => {
  it('las etiquetas internas salen del diccionario', () => {
    const w = slider({ modelValue: 50 }, { provide: provideI18n(echoI18n) })
    expect(thumb(w).attributes('aria-valuetext')).toBe('⟦nebula.slider.valueText {"value":"50","min":"0","max":"100"}⟧')
  })

  it('en inglés el texto del valor se traduce', () => {
    const w = slider({ modelValue: 50 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(thumb(w).attributes('aria-valuetext')).toBe('50 (from 0 to 100)')
  })

  it('en español el texto del valor se traduce', () => {
    expect(thumb(slider({ modelValue: 50 })).attributes('aria-valuetext')).toBe('50 (de 0 a 100)')
  })

  it.each([
    ['mx', '1,234.5'],
    ['us', '1,234.5'],
    ['test-de', '1.234,5'],
  ])('1234.5 con paso 0.5 en %s se muestra %s', (region, text) => {
    const w = slider({ modelValue: 1234.5, min: 0, max: 2000, step: 0.5, showValue: true, region })
    expect(w.find('output').text()).toBe(text)
    expect(thumb(w).attributes('aria-valuetext')).toContain(text)
  })

  it('el valor mostrado usa cifras tabulares y se omite sin showValue', () => {
    const w = slider({ modelValue: 5, showValue: true })
    expect(w.find('output').classes()).toContain('n-num')
    expect(slider({ modelValue: 5 }).find('output').exists()).toBe(false)
  })

  it('con paso entero no muestra decimales', () => {
    expect(slider({ modelValue: 7, showValue: true }).find('output').text()).toBe('7')
  })
})

describe('NebulaSlider estructura', () => {
  it('declara el patrón slider con sus atributos', () => {
    const w = slider({ modelValue: 30, min: 10, max: 60 })
    const el = thumb(w)
    expect(el.attributes('aria-orientation')).toBe('horizontal')
    expect(el.attributes('aria-valuemin')).toBe('10')
    expect(el.attributes('aria-valuemax')).toBe('60')
    expect(el.attributes('aria-valuenow')).toBe('30')
    expect(el.attributes('aria-labelledby')).toBe(w.find('.sl-label').attributes('id'))
    expect(w.find('.sl-label').text()).toBe('Descuento')
  })

  it('la posición y el relleno siguen al valor', () => {
    const w = slider({ modelValue: 25 })
    expect(thumb(w).attributes('style')).toContain('left: 25%')
    expect(w.find('.sl-fill').attributes('style')).toContain('width: 25%')
  })
})

describe('NebulaSlider camino feliz', () => {
  it('el puntero de 0 a 50 % emite 50 y al soltar confirma', async () => {
    const w = slider({ modelValue: 0 })
    await thumb(w).trigger('pointerdown', { clientX: 0 })
    move(100)
    release()
    expect(emitted(w)).toEqual([50])
    expect(w.emitted().change).toEqual([[50]])
  })
})

describe('NebulaSlider captura del puntero', () => {
  it('al pulsar la perilla captura el puntero y el contenedor no selecciona texto', async () => {
    const w = slider({ modelValue: 20 })
    const set = vi.fn()
    Object.assign(thumb(w).element, { setPointerCapture: set })
    await thumb(w).trigger('pointerdown', { pointerId: 5 })
    expect(set).toHaveBeenCalledWith(5)
    release()
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaSlider.vue'), 'utf8')).toContain('user-select: none')
  })

  it('al pulsar el riel captura el puntero en el riel', async () => {
    const w = slider({ modelValue: 20 })
    const track = w.find('.sl-track').element
    const set = vi.fn()
    Object.assign(track, { setPointerCapture: set })
    await w.find('.sl-track').trigger('pointerdown', { pointerId: 8, clientX: 100 })
    expect(set).toHaveBeenCalledWith(8)
    release()
  })
})
