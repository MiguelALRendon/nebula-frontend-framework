import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NebulaTableToolbar, NebulaSegmented, registerRegion } from '../src'
import { setLocale } from '../src/utils/i18n'

registerRegion({ id: 'test-de-toolbar', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const quickFilters = [
  { id: 'open', label: 'Abiertos' },
  { id: 'late', label: 'Vencidos' },
]
const bulkActions = [{ id: 'export', label: 'Exportar', icon: 'download' as const }]

const toolbar = (props: Record<string, unknown> = {}) => mount(NebulaTableToolbar, { props: { quickFilters, bulkActions, ...props }, attachTo: document.body })
type Wrapper = ReturnType<typeof toolbar>
const bulkGroup = (wrapper: Wrapper) => wrapper.findAll('.selection [role=group]').find((group) => group.find('button.bulk').exists())

afterEach(() => {
  vi.useRealTimers()
  setLocale('es')
  document.body.innerHTML = ''
})

describe('NebulaTableToolbar', () => {
  it('es un grupo con nombre y sin filtros ni acciones solo deja busqueda y densidad', () => {
    const wrapper = mount(NebulaTableToolbar)
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.attributes('aria-label')).toBe('Herramientas de la tabla')
    expect(wrapper.find('.filters').exists()).toBe(false)
    expect(wrapper.findAll('[role=radio]')).toHaveLength(2)
    expect(wrapper.find('input').element.value).toBe('')
  })

  it('emite la busqueda al escribir y la confirma al esperar', async () => {
    vi.useFakeTimers()
    const wrapper = toolbar()
    await wrapper.find('input').setValue('norte')
    expect(wrapper.emitted('update:search')).toEqual([['norte']])
    expect(wrapper.emitted('search')).toBeUndefined()
    vi.runAllTimers()
    expect(wrapper.emitted('search')).toEqual([['norte']])
  })

  it('alterna filtros rapidos con aria-pressed, icono y sin mutar la entrada', async () => {
    const activeFilters = ['open']
    const wrapper = toolbar({ activeFilters })
    const [open, late] = wrapper.findAll('button.quick')
    expect([open.attributes('aria-pressed'), late.attributes('aria-pressed')]).toEqual(['true', 'false'])
    expect([open.find('svg').exists(), late.find('svg').exists()]).toEqual([true, false])
    await late.trigger('click')
    expect(wrapper.emitted('update:activeFilters')).toEqual([[['open', 'late']]])
    expect(activeFilters).toEqual(['open'])
  })

  it('sin v-model conserva su propio estado de filtros', async () => {
    const wrapper = mount(NebulaTableToolbar, { props: { quickFilters } })
    const open = () => wrapper.find('button.quick')
    await open().trigger('click')
    expect(open().attributes('aria-pressed')).toBe('true')
    await open().trigger('click')
    expect(open().attributes('aria-pressed')).toBe('false')
  })

  it.each([0, -1])('con %s seleccionados no hay acciones ni contador', (selectedCount) => {
    const wrapper = toolbar({ selectedCount })
    expect(bulkGroup(wrapper)).toBeUndefined()
    expect(wrapper.find('.count').text()).toBe('')
    expect(wrapper.find('.selection').classes()).toContain('idle')
  })

  it('con seleccion muestra el contador y emite la accion', async () => {
    const wrapper = toolbar({ selectedCount: 2 })
    expect(wrapper.find('.count').text()).toBe('2 seleccionados')
    expect(bulkGroup(wrapper)!.attributes('aria-label')).toBe('Acciones masivas')
    await wrapper.find('button.bulk').trigger('click')
    expect(wrapper.emitted('bulk-action')).toEqual([['export']])
  })

  it('con uno usa singular, formatea miles y sin acciones no crea el grupo', async () => {
    const wrapper = toolbar({ selectedCount: 1, bulkActions: [] })
    expect(wrapper.find('.count').text()).toBe('1 seleccionado')
    expect(bulkGroup(wrapper)).toBeUndefined()
    await wrapper.setProps({ selectedCount: 12345 })
    expect(wrapper.find('.count').text()).toBe('12,345 seleccionados')
  })

  it('emite la densidad elegida sin tocar el documento', async () => {
    delete document.documentElement.dataset.density
    const wrapper = toolbar()
    await wrapper.findAll('[role=radio]')[1].trigger('click')
    expect(wrapper.emitted('update:density')).toEqual([['compact']])
    expect(document.documentElement.dataset.density).toBeUndefined()
  })

  it('usa el diccionario en español e ingles', () => {
    const texts = (selectedCount: number) => {
      const wrapper = toolbar({ selectedCount })
      return [
        wrapper.attributes('aria-label'),
        wrapper.find('input').attributes('aria-label'),
        wrapper.find('.filters').attributes('aria-label'),
        bulkGroup(wrapper)!.attributes('aria-label'),
        wrapper.find('.count').text(),
        wrapper.find('[role=radiogroup]').attributes('aria-label'),
        ...wrapper.findAll('[role=radio]').map((radio) => radio.text()),
      ]
    }
    expect(texts(2)).toEqual(['Herramientas de la tabla', 'Buscar', 'Filtros rápidos', 'Acciones masivas', '2 seleccionados', 'Densidad', 'Cómodo', 'Compacto'])
    setLocale('en')
    expect(texts(2)).toEqual(['Table tools', 'Search', 'Quick filters', 'Bulk actions', '2 selected', 'Density', 'Comfortable', 'Compact'])
    expect(texts(1)[4]).toBe('1 selected')
  })
})

describe('NebulaTableToolbar: region y variante', () => {
  it('formatea el conteo de la seleccion con la region indicada', () => {
    expect(toolbar({ selectedCount: 12345, region: 'test-de-toolbar' }).find('.count').text()).toBe('12.345 seleccionados')
  })

  it('usa la variante con contorno de NebulaSegmented', () => {
    const segmented = toolbar().findComponent(NebulaSegmented)
    expect(segmented.props('variant')).toBe('bordered')
    expect(segmented.classes()).toContain('bordered')
  })
})
