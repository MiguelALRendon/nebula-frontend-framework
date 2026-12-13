import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { NebulaFilterChips } from '../src'
import type { FilterChip } from '../src'
import TagChip from '../src/components/internal/TagChip.vue'
import { setLocale } from '../src/utils/i18n'

const filters: FilterChip[] = [
  { id: 'state', label: 'Estado', value: 'Activo' },
  { id: 'client', label: 'Cliente', value: 'Norte' },
  { id: 'amount', label: 'Importe', value: 'mayor que 100' },
]

const chips = (list: FilterChip[] = filters) => mount(NebulaFilterChips, { props: { filters: list }, attachTo: document.body })
type Wrapper = ReturnType<typeof chips>
const removers = (wrapper: Wrapper) => wrapper.findAll<HTMLButtonElement>('button.tag-chip-remove')
const without = (...ids: string[]) => filters.filter((filter) => !ids.includes(filter.id))
const press = async (wrapper: Wrapper, index: number) => {
  removers(wrapper)[index].element.focus()
  await removers(wrapper)[index].trigger('click')
}

afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

describe('NebulaFilterChips', () => {
  it('sin filtros deja el grupo vacio', () => {
    const wrapper = chips([])
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.text()).toBe('')
    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('pinta cada chip como elemento de lista con su valor', () => {
    const wrapper = chips()
    expect(wrapper.findAll('li .tag-chip-text').map((item) => item.text())).toEqual(['Estado: Activo', 'Cliente: Norte', 'Importe: mayor que 100'])
  })

  it('usa el chip compartido en su variante de filtro', () => {
    const shared = chips().findAllComponents(TagChip)
    expect(shared.map((chip) => chip.props('variant'))).toEqual(['filter', 'filter', 'filter'])
  })

  it('con un solo filtro no ofrece limpiar todo', () => {
    expect(chips([filters[0]]).find('button.clear').exists()).toBe(false)
  })

  it('quitar emite el id y limpiar emite clear', async () => {
    const wrapper = chips()
    await removers(wrapper)[0].trigger('click')
    expect(wrapper.emitted('remove')).toEqual([['state']])
    await wrapper.find('button.clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it.each([
    [0, 'state', 'Quitar filtro Cliente'],
    [2, 'amount', 'Quitar filtro Cliente'],
  ])('al quitar el chip %s el foco pasa al vecino', async (index, id, expected) => {
    const wrapper = chips()
    await press(wrapper, index)
    await wrapper.setProps({ filters: without(id) })
    expect(document.activeElement!.getAttribute('aria-label')).toBe(expected)
  })

  it('mueve el foco aunque la aplicacion quite el filtro mas tarde', async () => {
    const wrapper = chips()
    await press(wrapper, 0)
    await wrapper.setProps({ filters: [...filters] })
    await wrapper.setProps({ filters: without('state') })
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Quitar filtro Cliente')
  })

  it('sin chips restantes el foco va al grupo', async () => {
    const wrapper = chips()
    await wrapper.find('button.clear').trigger('click')
    await wrapper.setProps({ filters: [] })
    expect(document.activeElement).toBe(wrapper.element)
  })

  it('no roba el foco si ya esta fuera ni ante cambios que no pidio', async () => {
    const outside = document.createElement('input')
    document.body.append(outside)
    const wrapper = chips()
    await wrapper.setProps({ filters: without('state') })
    expect(document.activeElement).toBe(document.body)
    await removers(wrapper)[0].trigger('click')
    outside.focus()
    await wrapper.setProps({ filters: without('state', 'client') })
    await nextTick()
    expect(document.activeElement).toBe(outside)
  })

  it('usa el diccionario en español e ingles', () => {
    const texts = () => {
      const wrapper = chips()
      return [wrapper.attributes('aria-label'), removers(wrapper)[0].attributes('aria-label'), wrapper.find('button.clear').text()]
    }
    expect(texts()).toEqual(['Filtros activos', 'Quitar filtro Estado', 'Limpiar todo'])
    setLocale('en')
    expect(texts()).toEqual(['Active filters', 'Remove Estado filter', 'Clear all'])
  })
})
