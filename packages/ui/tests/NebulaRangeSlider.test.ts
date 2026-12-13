import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaRangeSlider from '../src/components/NebulaRangeSlider.vue'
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

function range(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}, width = 200) {
  wrapper = mount(NebulaRangeSlider, {
    props: {
      label: 'Precio',
      modelValue: [20, 80] as [number, number],
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as [number, number] }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  wrapper.find('.sl-lane').element.getBoundingClientRect = () => ({
    left: 0,
    width,
    top: 0,
    right: width,
    bottom: 20,
    height: 20,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  })
  return wrapper
}
const thumbs = (w: VueWrapper) => w.findAll('[role=slider]')
const move = (clientX: number) => window.dispatchEvent(new MouseEvent('pointermove', { clientX, buttons: 1 }))
const release = () => window.dispatchEvent(new MouseEvent('pointerup'))
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const now = (w: VueWrapper) => thumbs(w).map((thumb) => thumb.attributes('aria-valuenow'))

describe('NebulaRangeSlider adversarial', () => {
  it('deshabilitado ignora teclado, riel, perillas y marcas', async () => {
    const w = range({ disabled: true, marks: true, step: 20 })
    await thumbs(w)[0].trigger('keydown', { key: 'ArrowRight' })
    await thumbs(w)[1].trigger('keydown', { key: 'Home' })
    await w.find('.sl-track').trigger('pointerdown', { clientX: 100 })
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    await w.find('.sl-mark').trigger('click')
    move(10)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toBeUndefined()
    expect(thumbs(w).map((thumb) => thumb.attributes('tabindex'))).toEqual(['-1', '-1'])
    expect(thumbs(w).map((thumb) => thumb.attributes('aria-disabled'))).toEqual(['true', 'true'])
  })

  it('habilitado deja ambas perillas en el orden de tabulación, mínima primero', () => {
    const w = range()
    expect(thumbs(w).map((thumb) => thumb.attributes('tabindex'))).toEqual(['0', '0'])
    expect(thumbs(w).map((thumb) => thumb.attributes('aria-disabled'))).toEqual([undefined, undefined])
    expect(thumbs(w)[0].attributes('style')).toContain('left: 20%')
    expect(thumbs(w)[1].attributes('style')).toContain('left: 80%')
  })

  it('mover la perilla mínima por encima de la máxima la deja en máximo menos la separación', async () => {
    const w = range({ minGap: 10 })
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    move(190)
    release()
    await w.vm.$nextTick()
    expect(models(w)).toEqual([[70, 80]])
    expect(now(w)).toEqual(['70', '80'])
  })

  it('arrastrar la perilla máxima a 10 con 20-80 la deja en 20 más la separación', async () => {
    const w = range({ minGap: 5 })
    await thumbs(w)[1].trigger('pointerdown', { clientX: 160 })
    move(20)
    release()
    expect(models(w)).toEqual([[20, 25]])
  })

  it('un modelo invertido se muestra ordenado sin emitir', () => {
    const w = range({ modelValue: [80, 20] })
    expect(now(w)).toEqual(['20', '80'])
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('un modelo fuera del rango se recorta al mostrarse', () => {
    expect(now(range({ modelValue: [-50, 500] }))).toEqual(['0', '100'])
  })

  it('sin modelo y con otro rango abarca todo el rango', () => {
    const w = range({ modelValue: undefined, min: 10, max: 50 })
    expect(now(w)).toEqual(['10', '50'])
  })

  it('con perillas pegadas por la separación ninguna cruza a la otra por teclado', async () => {
    const w = range({ modelValue: [40, 50], minGap: 10 })
    await thumbs(w)[0].trigger('keydown', { key: 'ArrowRight' })
    await thumbs(w)[1].trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(now(w)).toEqual(['40', '50'])
  })

  it('Home en la máxima y End en la mínima respetan la separación', async () => {
    const w = range({ minGap: 10 })
    await thumbs(w)[1].trigger('keydown', { key: 'Home' })
    expect(models(w)).toEqual([[20, 30]])
    await thumbs(w)[0].trigger('keydown', { key: 'End' })
    await w.vm.$nextTick()
    expect(models(w)).toEqual([[20, 30]])
    expect(w.emitted().change).toEqual([[[20, 30]], [[20, 30]]])
  })

  it('un riel de ancho cero no emite', async () => {
    const w = range({}, {}, 0)
    await w.find('.sl-track').trigger('pointerdown', { clientX: 50 })
    move(60)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it.each(['Tab', 'Enter', 'Escape', 'x'])('la tecla %s no emite ni se cancela', (key) => {
    const w = range()
    const event = new KeyboardEvent('keydown', { key, cancelable: true })
    thumbs(w)[0].element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('después de soltar el puntero las perillas ya no se mueven', async () => {
    const w = range()
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    release()
    move(100)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })

  it('al desmontar durante un arrastre se quitan los escuchas', async () => {
    const w = range()
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    w.unmount()
    wrapper = undefined
    move(100)
    release()
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    expect(w.emitted().change).toBeUndefined()
  })
})

describe('NebulaRangeSlider interacción', () => {
  it('pulsar el riel mueve la perilla más cercana', async () => {
    const w = range()
    await w.find('.sl-track').trigger('pointerdown', { clientX: 60 })
    release()
    expect(models(w)).toEqual([[30, 80]])
    await w.find('.sl-track').trigger('pointerdown', { clientX: 190 })
    release()
    expect(models(w)).toEqual([
      [30, 80],
      [30, 95],
    ])
  })

  it('pulsar el riel enfoca la perilla que se movió', async () => {
    const w = range()
    await w.find('.sl-track').trigger('pointerdown', { clientX: 190 })
    expect(document.activeElement).toBe(thumbs(w)[1].element)
    release()
  })

  it('pulsar una perilla la enfoca sin mover el valor', async () => {
    const w = range()
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    expect(document.activeElement).toBe(thumbs(w)[0].element)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
    release()
  })

  it('al soltar confirma el último par y emite change una sola vez', async () => {
    const w = range()
    await thumbs(w)[0].trigger('pointerdown', { clientX: 40 })
    move(60)
    await w.vm.$nextTick()
    move(80)
    expect(w.emitted().change).toBeUndefined()
    release()
    expect(w.emitted().change).toEqual([[[40, 80]]])
  })

  it('las flechas mueven cada perilla por separado', async () => {
    const w = range({ step: 5 })
    await thumbs(w)[0].trigger('keydown', { key: 'ArrowRight' })
    expect(models(w)).toEqual([[25, 80]])
    await thumbs(w)[1].trigger('keydown', { key: 'ArrowLeft' })
    expect(models(w)).toEqual([
      [25, 80],
      [25, 75],
    ])
    expect(w.emitted().change).toEqual([[[25, 80]], [[25, 75]]])
  })

  it('una marca mueve la perilla más cercana y confirma', async () => {
    const w = range({ marks: true, step: 20, modelValue: [20, 80] })
    await w.findAll('.sl-mark')[4].trigger('click')
    expect(models(w)).toBeUndefined()
    expect(w.emitted().change).toEqual([[[20, 80]]])
    await w.findAll('.sl-mark')[0].trigger('click')
    expect(models(w)).toEqual([[0, 80]])
  })

  it('una marca fuera del paso se ajusta antes de elegir perilla', async () => {
    const w = range({ marks: [{ value: 33 }], step: 10, modelValue: [20, 80] })
    await w.find('.sl-mark').trigger('click')
    expect(models(w)).toEqual([[30, 80]])
  })

  it('pulsar una marca no inicia un arrastre', async () => {
    const w = range({ marks: true, step: 20 })
    await w.findAll('.sl-mark')[1].trigger('pointerdown', { clientX: 40 })
    move(190)
    expect(w.emitted()['update:modelValue']).toBeUndefined()
  })
})

describe('NebulaRangeSlider estructura y textos', () => {
  it('cada perilla declara su rango dinámico según la otra y la separación', () => {
    const w = range({ minGap: 5 })
    const [lo, hi] = thumbs(w)
    expect([lo.attributes('aria-valuemin'), lo.attributes('aria-valuemax')]).toEqual(['0', '75'])
    expect([hi.attributes('aria-valuemin'), hi.attributes('aria-valuemax')]).toEqual(['25', '100'])
  })

  it('con separación mayor que el espacio disponible el máximo de la mínima no baja del mínimo', () => {
    const w = range({ modelValue: [0, 3], minGap: 5, min: 0, max: 100 })
    expect(thumbs(w)[0].attributes('aria-valuemax')).toBe('0')
  })

  it('las etiquetas accesibles salen del diccionario', () => {
    const w = range({}, { provide: provideI18n(echoI18n) })
    expect(thumbs(w).map((thumb) => thumb.attributes('aria-label'))).toEqual([
      '⟦nebula.rangeslider.minLabel {"label":"Precio"}⟧',
      '⟦nebula.rangeslider.maxLabel {"label":"Precio"}⟧',
    ])
    expect(thumbs(w)[0].attributes('aria-valuetext')).toBe('⟦nebula.rangeslider.valueText {"value":"20","min":"0","max":"100"}⟧')
  })

  it('en inglés anuncia mínimo y máximo traducidos', () => {
    const w = range({ label: 'Price' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(thumbs(w).map((thumb) => thumb.attributes('aria-label'))).toEqual(['Price: minimum', 'Price: maximum'])
    expect(thumbs(w)[1].attributes('aria-valuetext')).toBe('80 (from 0 to 100)')
  })

  it('en español anuncia mínimo y máximo', () => {
    expect(thumbs(range()).map((thumb) => thumb.attributes('aria-label'))).toEqual(['Precio: mínimo', 'Precio: máximo'])
  })

  it.each([
    ['mx', '1,200 – 1,234.5'],
    ['us', '1,200 – 1,234.5'],
    ['test-de', '1.200 – 1.234,5'],
  ])('el valor mostrado en %s es %s', (region, text) => {
    const w = range({ modelValue: [1200, 1234.5], min: 0, max: 2000, step: 0.5, showValue: true, region })
    expect(w.find('output').text()).toBe(text)
    expect(w.find('output').classes()).toContain('n-num')
  })

  it('sin showValue no hay salida', () => {
    expect(range().find('output').exists()).toBe(false)
  })

  it('el relleno cubre de la mínima a la máxima', () => {
    const style = range().find('.sl-fill').attributes('style')
    expect(style).toContain('left: 20%')
    expect(style).toContain('width: 60%')
  })

  it('la mínima pasa al frente cuando está en la mitad derecha', async () => {
    const w = range()
    expect(thumbs(w)[0].classes()).not.toContain('is-top')
    await w.setProps({ modelValue: [90, 100] })
    expect(thumbs(w)[0].classes()).toContain('is-top')
  })

  it('las marcas etiquetadas reservan espacio y llevan cifras tabulares', () => {
    const w = range({ marks: [{ value: 0, label: 'Mín' }] })
    expect(w.classes()).toContain('has-labels')
    expect(w.find('.sl-mark-label').classes()).toContain('n-num')
    expect(range({ marks: true }).classes()).not.toContain('has-labels')
  })
})

describe('NebulaRangeSlider camino feliz', () => {
  it('fijar un rango de precios mínimo y máximo con el teclado', async () => {
    const w = range({ modelValue: [10, 90], step: 10 })
    await thumbs(w)[0].trigger('keydown', { key: 'ArrowRight' })
    await thumbs(w)[1].trigger('keydown', { key: 'ArrowLeft' })
    expect(now(w)).toEqual(['20', '80'])
  })
})

describe('NebulaRangeSlider captura del puntero', () => {
  it('al pulsar una perilla captura el puntero y suelta al terminar', async () => {
    const w = range()
    const set = vi.fn()
    const free = vi.fn()
    Object.assign(thumbs(w)[1].element, { setPointerCapture: set, releasePointerCapture: free })
    await thumbs(w)[1].trigger('pointerdown', { pointerId: 4 })
    expect(set).toHaveBeenCalledWith(4)
    release()
    expect(free).toHaveBeenCalledWith(4)
    expect(readFileSync(resolve(__dirname, '../src/components/NebulaRangeSlider.vue'), 'utf8')).toContain('user-select: none')
  })
})
