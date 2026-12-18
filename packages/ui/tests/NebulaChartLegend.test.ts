import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'
import NebulaChartLegend from '../src/components/NebulaChartLegend.vue'
import { NebulaChartLegend as Exported } from '../src/index'
import { registerIcons } from '../src/icons'
import { seriesColor } from '../src/utils/chartPalette'
import { createI18n, NEBULA_I18N, setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const items = [
  { id: 'a', label: 'Ventas' },
  { id: 'b', label: 'Costos', color: 'rgb(1 2 3)' },
  { id: 'c', label: 'Margen' },
]
const legend = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  mount(NebulaChartLegend, { props: { items, modelValue: ['a', 'b', 'c'], ...props }, ...options })
const buttons = (view: ReturnType<typeof legend>) => view.findAll('button.legend-item')

describe('NebulaChartLegend', () => {
  it('sin items no dibuja botones ni falla', () => {
    expect(buttons(legend({ items: [] }))).toHaveLength(0)
    expect(buttons(legend({ items: undefined as never }))).toHaveLength(0)
    expect(legend({ modelValue: undefined as never }).findAll('[aria-pressed="false"]')).toHaveLength(3)
  })

  it('ids duplicados se reducen al primero y los ids desconocidos del modelo se ignoran', () => {
    const view = legend({ items: [...items, { id: 'a', label: 'Repetida' }], modelValue: ['a', 'zzz'] })
    expect(buttons(view)).toHaveLength(3)
    expect(buttons(view)[0].text()).toBe('Ventas')
    expect(buttons(view).map((button) => button.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])
  })

  it('cada item es un botón con aria-pressed y el color propio o el del ciclo', () => {
    const view = legend()
    expect(buttons(view).every((button) => button.attributes('type') === 'button')).toBe(true)
    const swatches = view.findAll('.swatch').map((swatch) => (swatch.element as HTMLElement).style.background)
    expect(swatches).toEqual([seriesColor(0), 'rgb(1 2 3)', seriesColor(2)])
    expect(view.attributes('role')).toBe('group')
    expect(view.attributes('aria-label')).toBe('Series')
  })

  it('el clic desactiva un item activo y lo activa de nuevo, en el orden de los items', async () => {
    const view = legend()
    await buttons(view)[1].trigger('click')
    expect(view.emitted('update:modelValue')).toEqual([[['a', 'c']]])
    const off = legend({ modelValue: ['c'] })
    await buttons(off)[0].trigger('click')
    expect(off.emitted('update:modelValue')).toEqual([[['a', 'c']]])
  })

  it('permite dejar la lista vacía por defecto y respeta minActive', async () => {
    const view = legend({ modelValue: ['a'] })
    await buttons(view)[0].trigger('click')
    expect(view.emitted('update:modelValue')).toEqual([[[]]])
    const guarded = legend({ modelValue: ['a'], minActive: 1 })
    await buttons(guarded)[0].trigger('click')
    expect(guarded.emitted('update:modelValue')).toBeUndefined()
    await buttons(guarded)[1].trigger('click')
    expect(guarded.emitted('update:modelValue')).toEqual([[['a', 'b']]])
    const floorless = legend({ modelValue: ['a'], minActive: -3 })
    await buttons(floorless)[0].trigger('click')
    expect(floorless.emitted('update:modelValue')).toEqual([[[]]])
    const odd = legend({ modelValue: ['a'], minActive: 1.5 })
    await buttons(odd)[0].trigger('click')
    expect(odd.emitted('update:modelValue')).toEqual([[[]]])
  })

  it('un item inactivo se tacha y muestra el icono de ojo; uno activo no', () => {
    const view = legend({ modelValue: ['a'] })
    expect(buttons(view)[0].find('.eye').exists()).toBe(false)
    expect(buttons(view)[1].classes()).toContain('off')
    expect(buttons(view)[1].find('.eye').exists()).toBe(true)
    expect(view.findAll('.eye')).toHaveLength(2)
  })

  it('el icono sale del registro y funciona con un registro vacío o sustituido', () => {
    registerIcons({})
    expect(legend({ modelValue: [] }).findAll('.eye')).toHaveLength(3)
    registerIcons({ eye: { render: () => h('svg') } })
    expect(legend({ modelValue: [] }).findAll('.eye')).toHaveLength(3)
  })

  it('una sola parada de tabulación y las flechas mueven el foco', async () => {
    const view = legend({}, { attachTo: document.body })
    expect(buttons(view).map((button) => button.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await buttons(view)[0].trigger('keydown', { key: 'ArrowRight' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(buttons(view)[1].element)
    await buttons(view)[1].trigger('keydown', { key: 'End' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(buttons(view)[2].element)
    await buttons(view)[2].trigger('keydown', { key: 'ArrowLeft' })
    await view.vm.$nextTick()
    expect(document.activeElement).toBe(buttons(view)[1].element)
    expect(buttons(view).map((button) => button.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
    view.unmount()
  })

  it('la orientación vertical y el nombre propio se aplican', () => {
    const view = legend({ orientation: 'vertical', ariaLabel: 'Leyenda de ventas' })
    expect(view.classes()).toContain('vertical')
    expect(view.attributes('aria-label')).toBe('Leyenda de ventas')
    expect(legend().classes()).toContain('horizontal')
  })

  it('el slot item reemplaza el contenido con el item y su estado', () => {
    const view = legend(
      { modelValue: ['a'] },
      { slots: { item: '<template #item="{ item, active }"><i class="mine">{{ item.id }}{{ active }}</i></template>' } },
    )
    expect(view.findAll('.mine').map((mine) => mine.text())).toEqual(['atrue', 'bfalse', 'cfalse'])
  })

  it('el nombre del grupo se traduce al inglés', () => {
    expect(legend({}, { global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } }).attributes('aria-label')).toBe('Series')
  })

  it('se exporta desde el índice', () => {
    expect(Exported).toBe(NebulaChartLegend)
  })
})
