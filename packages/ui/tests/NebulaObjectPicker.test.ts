import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import NebulaObjectPicker from '../src/components/NebulaObjectPicker.vue'
import { createI18n, setLocale } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

beforeEach(() => {
  setLocale('es')
})
afterEach(() => {
  vi.restoreAllMocks()
  setLocale('es')
})

const items = [
  { id: 'a', title: 'Alfa', sub: 'Primero', avatar: { name: 'Ana Ruiz' }, meta: 'm1' },
  { id: 'b', title: 'Beta' },
  { id: 'c', title: 'Gama' },
]
const render = (props: Record<string, unknown> = {}, provide: Record<symbol, unknown> = {}) =>
  mount(NebulaObjectPicker, { props: { title: 'Elementos', items, modelValue: [], ...props }, global: { stubs: { teleport: true }, provide } })
const open = (wrapper: VueWrapper) => wrapper.find('[aria-label="Elegir: Elementos"]').trigger('click')
const button = (wrapper: VueWrapper, text: string) => wrapper.findAll('button').find((node) => node.text() === text)!
const option = (wrapper: VueWrapper, title: string) => wrapper.findAll('[role=option]').find((node) => node.find('b').text() === title)!
const selected = (wrapper: VueWrapper) => wrapper.findAll('[role=option][aria-selected=true]').map((node) => node.find('b').text())
const chooser = (wrapper: VueWrapper) => wrapper.find('.control > button')
const search = (wrapper: VueWrapper) => wrapper.find('input[type=search]')
const listed = (wrapper: VueWrapper) => wrapper.findAll('[role=option] b').map((node) => node.text())
const footer = (wrapper: VueWrapper) => wrapper.findAll('.df button').map((node) => node.text())
const texts = (wrapper: VueWrapper) => [
  wrapper.find('.ph').text(),
  chooser(wrapper).attributes('aria-label'),
  search(wrapper).attributes('placeholder'),
  search(wrapper).attributes('aria-label'),
  wrapper.find('.foot').text(),
  ...footer(wrapper),
]

describe('NebulaObjectPicker', () => {
  it('el botón de quitar chip no se encoge por debajo del objetivo táctil', () => {
    const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/components/internal/TagChip.vue'), 'utf8')
    const rule = source.match(/\.tag-chip\.is-tinted \.tag-chip-remove \{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('flex: none')
    expect(rule).toContain('width: var(--tap)')
    expect(rule).toContain('height: var(--tap)')
  })

  it('deshabilitado bloquea el botón de elegir, los chips y la ventana', async () => {
    const w = render({ disabled: true, modelValue: ['a', 'b'] })
    expect(w.find('.n-field').classes()).toContain('is-disabled')
    const choose = w.find('[aria-label="Elegir: Elementos"]')
    expect(choose.attributes('disabled')).toBeDefined()
    await choose.trigger('click')
    expect(w.find('[role=dialog]').exists()).toBe(false)
    const removes = w.findAll('.chip button')
    expect(removes).toHaveLength(2)
    expect(w.find('.chips').attributes('aria-disabled')).toBe('true')
    expect(removes.every((remove) => remove.attributes('disabled') !== undefined)).toBe(true)
    await removes[0].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('sin disabled todo queda habilitado', () => {
    const w = render({ modelValue: ['a'] })
    expect(w.find('.n-field').classes()).not.toContain('is-disabled')
    expect(w.find('[aria-label="Elegir: Elementos"]').attributes('disabled')).toBeUndefined()
    expect(w.find('.chip button').attributes('disabled')).toBeUndefined()
  })

  it('sin selección muestra el texto por defecto y ningún chip', () => {
    const wrapper = render()
    expect(wrapper.find('.ph').text()).toBe('Sin selección')
    expect(wrapper.findAll('.chip')).toHaveLength(0)
  })

  it('un identificador que no existe en la lista no genera chip', () => {
    const wrapper = render({ modelValue: ['zz'], placeholder: 'Elige algo' })
    expect(wrapper.findAll('.chip')).toHaveLength(0)
    expect(wrapper.find('.ph').text()).toBe('Elige algo')
  })

  it('quitar un chip emite la selección sin ese elemento y sin enviar formularios', async () => {
    const wrapper = render({ modelValue: ['a', 'b'] })
    const remove = wrapper.find('[aria-label="Quitar Alfa"]')
    expect(remove.attributes('type')).toBe('button')
    await remove.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['b']]])
  })

  it('una búsqueda sin coincidencias lo avisa y no lista opciones', async () => {
    const wrapper = render()
    await open(wrapper)
    await wrapper.find('input[type=search]').setValue('inexistente')
    expect(wrapper.findAll('[role=option]')).toHaveLength(0)
    expect(wrapper.find('.none').text()).toContain('«inexistente»')
  })

  it('cancelar no emite y reabrir descarta el borrador y la búsqueda', async () => {
    const wrapper = render({ modelValue: ['a'], multiple: true })
    await open(wrapper)
    await option(wrapper, 'Beta').trigger('click')
    await wrapper.find('input[type=search]').setValue('beta')
    await button(wrapper, 'Cancelar').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await open(wrapper)
    expect((wrapper.find('input[type=search]').element as HTMLInputElement).value).toBe('')
    expect(selected(wrapper)).toEqual(['Alfa'])
  })

  it('en selección simple elegir otro elemento reemplaza al anterior', async () => {
    const wrapper = render({ modelValue: ['a'] })
    await open(wrapper)
    await option(wrapper, 'Beta').trigger('click')
    await option(wrapper, 'Gama').trigger('click')
    expect(selected(wrapper)).toEqual(['Gama'])
  })

  it('en selección múltiple pulsar dos veces desmarca', async () => {
    const wrapper = render({ multiple: true })
    await open(wrapper)
    await option(wrapper, 'Alfa').trigger('click')
    await option(wrapper, 'Beta').trigger('click')
    await option(wrapper, 'Beta').trigger('click')
    expect(selected(wrapper)).toEqual(['Alfa'])
  })

  it('la casilla de cada opción alterna la selección una sola vez', async () => {
    const wrapper = render({ multiple: true })
    await open(wrapper)
    await option(wrapper, 'Beta').find('[role=checkbox]').trigger('click')
    expect(selected(wrapper)).toEqual(['Beta'])
  })

  it('con error lo anuncia junto al campo obligatorio', () => {
    const wrapper = render({ label: 'Equipo', required: true, error: 'Falta el equipo' })
    expect(wrapper.find('[role=alert]').text()).toBe('Falta el equipo')
    expect(wrapper.find('.label .req').exists()).toBe(true)
  })

  it('aplicar la selección múltiple emite el borrador', async () => {
    const wrapper = render({ modelValue: ['a'], multiple: true })
    await open(wrapper)
    await option(wrapper, 'Gama').trigger('click')
    await button(wrapper, 'Aplicar selección').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['a', 'c']]])
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })
})

describe('NebulaObjectPicker textos', () => {
  it('cambiar de idioma con la ventana abierta actualiza todos sus textos', async () => {
    const wrapper = render()
    await open(wrapper)
    expect(texts(wrapper)).toEqual([
      'Sin selección',
      'Elegir: Elementos',
      'Buscar…',
      'Buscar en la lista',
      '0 seleccionados · arrastra la cabecera para mover o la esquina para redimensionar',
      'Cancelar',
      'Aplicar selección',
    ])
    setLocale('en')
    await nextTick()
    expect(texts(wrapper)).toEqual([
      'No selection',
      'Choose: Elementos',
      'Search…',
      'Search the list',
      '0 selected · drag the header to move or the corner to resize',
      'Cancel',
      'Apply selection',
    ])
  })

  it.each([
    [[], '0 seleccionados'],
    [['a'], '1 seleccionado'],
    [['a', 'b'], '2 seleccionados'],
  ])('con la selección %j el pie dice «%s»', async (modelValue, expected) => {
    const wrapper = render({ modelValue, multiple: true })
    await open(wrapper)
    expect(wrapper.find('.foot').text()).toBe(`${expected} · arrastra la cabecera para mover o la esquina para redimensionar`)
  })

  it.each(['$&', '$1 y $$', '{label}', '{query}', '<img src=x>'])('un título y una búsqueda %j se muestran literalmente', async (value) => {
    const wrapper = render({ items: [{ id: 'z', title: value }], modelValue: ['z'], label: value })
    expect(wrapper.find('.chip button').attributes('aria-label')).toBe(`Quitar ${value}`)
    expect(chooser(wrapper).attributes('aria-label')).toBe(`Elegir: ${value}`)
    await chooser(wrapper).trigger('click')
    await search(wrapper).setValue(`${value}!`)
    expect(wrapper.find('.none').text()).toBe(`Sin coincidencias para «${value}!».`)
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('en inglés los chips, el aviso sin coincidencias y el botón usan la etiqueta recibida', async () => {
    setLocale('en')
    const wrapper = render({ modelValue: ['a'], label: 'Equipo' })
    expect(wrapper.find('.chip button').attributes('aria-label')).toBe('Remove Alfa')
    expect(chooser(wrapper).attributes('aria-label')).toBe('Choose: Equipo')
    await chooser(wrapper).trigger('click')
    await search(wrapper).setValue('zzz')
    expect(wrapper.find('.none').text()).toBe('No matches for “zzz”.')
  })

  it('el placeholder propio prevalece sobre el traducido', () => {
    setLocale('en')
    expect(render({ placeholder: 'Elige' }).find('.ph').text()).toBe('Elige')
  })

  it('dos selectores con instancias distintas inyectadas no se mezclan ni siguen a la global', async () => {
    const english = render({}, provideI18n(createI18n({ locale: 'en' })))
    const custom = render({}, provideI18n(createI18n({ dictionaries: { es: { 'nebula.objectpicker.none': 'Sin clientes' } } })))
    setLocale('en')
    await nextTick()
    expect([english.find('.ph').text(), custom.find('.ph').text()]).toEqual(['No selection', 'Sin clientes'])
  })

  it('todos los textos propios salen del servicio, con sus parámetros', async () => {
    const empty = render({}, provideI18n(echoI18n))
    await chooser(empty).trigger('click')
    await search(empty).setValue('q')
    expect(texts(empty)).toEqual([
      '⟦nebula.objectpicker.none⟧',
      '⟦nebula.objectpicker.choose {"label":"Elementos"}⟧',
      '⟦nebula.objectpicker.search⟧',
      '⟦nebula.objectpicker.searchLabel⟧',
      '⟦nebula.objectpicker.selectedMany {"count":0}⟧',
      '⟦nebula.common.cancel⟧',
      '⟦nebula.objectpicker.apply⟧',
    ])
    expect(empty.find('.none').text()).toBe('⟦nebula.objectpicker.noMatches {"query":"q"}⟧')
    const filled = render({ modelValue: ['a'] }, provideI18n(echoI18n))
    expect(filled.find('.chip button').attributes('aria-label')).toBe('⟦nebula.objectpicker.remove {"label":"Alfa"}⟧')
    await chooser(filled).trigger('click')
    expect(filled.find('.foot').text()).toBe('⟦nebula.objectpicker.selectedOne {"count":1}⟧')
  })
})

describe('NebulaObjectPicker búsqueda', () => {
  it.each([
    ['PRIMERO', ['Alfa']],
    ['c', ['Gama']],
    ['BET', ['Beta']],
    ['', ['Alfa', 'Beta', 'Gama']],
  ])('buscar %j filtra por título, detalle o identificador', async (query, expected) => {
    const wrapper = render()
    await open(wrapper)
    await search(wrapper).setValue(query)
    expect(listed(wrapper)).toEqual(expected)
    expect(wrapper.find('.none').exists()).toBe(false)
  })
})

describe('NebulaObjectPicker búsqueda con matchesText', () => {
  it('busca sin distinguir mayúsculas ni acentos en título, subtítulo e identificador', async () => {
    const wrapper = render({
      items: [
        { id: 'x1', title: 'Álvaro', sub: 'Ingeniería' },
        { id: 'zz', title: 'Beta' },
      ],
    })
    await open(wrapper)
    await search(wrapper).setValue('ALVARO')
    expect(listed(wrapper)).toEqual(['Álvaro'])
    await search(wrapper).setValue('ingenieria')
    expect(listed(wrapper)).toEqual(['Álvaro'])
    await search(wrapper).setValue('zz')
    expect(listed(wrapper)).toEqual(['Beta'])
  })
})

describe('NebulaObjectPicker foco, filtro y contenido propio', () => {
  const controlled = (modelValue: string[], props: Record<string, unknown> = {}, slots: Record<string, string> = {}) => {
    const wrapper: VueWrapper = mount(NebulaObjectPicker, {
      props: { title: 'Elementos', items, modelValue, ...props, 'onUpdate:modelValue': (value: string[]) => wrapper.setProps({ modelValue: value } as never) },
      slots,
      global: { stubs: { teleport: true } },
      attachTo: document.body,
    })
    return wrapper
  }
  const settle = () => new Promise((resolve) => setTimeout(resolve))

  it.each([
    [['a', 'b', 'c'], 0, 'Quitar Beta'],
    [['a', 'b', 'c'], 1, 'Quitar Gama'],
    [['a', 'b', 'c'], 2, 'Quitar Beta'],
    [['a'], 0, 'Elegir: Elementos'],
  ])('al quitar de %j el chip %i el foco pasa a «%s»', async (modelValue, at, label) => {
    const wrapper = controlled(modelValue)
    await wrapper.findAll('.chip button')[at].trigger('click')
    await settle()
    expect(document.activeElement?.getAttribute('aria-label')).toBe(label)
  })

  it('usa el filtro inyectado en lugar de la búsqueda por texto', async () => {
    const filter = vi.fn((item: { id: string }, query: string) => query === '' || item.id === 'c')
    const wrapper = controlled([], { filter })
    await open(wrapper)
    await search(wrapper).setValue('zzz')
    expect(listed(wrapper)).toEqual(['Gama'])
    expect(filter).toHaveBeenCalledWith(items[0], 'zzz')
  })

  it('los slots chip e item sustituyen el contenido y reciben el elemento', async () => {
    const wrapper = controlled(
      ['b'],
      {},
      {
        chip: '<template #chip="{ item }"><em class="propio">{{ item.title }}!</em></template>',
        item: '<template #item="{ item, selected }"><u class="fila">{{ item.id }}:{{ selected }}</u></template>',
      },
    )
    expect(wrapper.find('.chip .propio').text()).toBe('Beta!')
    await open(wrapper)
    expect(wrapper.findAll('.fila').map((node) => node.text())).toEqual(['a:false', 'b:true', 'c:false'])
  })
})

describe('NebulaObjectPicker error y cierre', () => {
  it('describe el botón de elegir con el mensaje de error y deja de hacerlo sin error', async () => {
    const wrapper = render({ error: 'Falta elegir' })
    const describedBy = chooser(wrapper).attributes('aria-describedby')!
    expect(wrapper.find(`[id="${describedBy}"]`).text()).toContain('Falta elegir')
    await wrapper.setProps({ error: '' } as never)
    expect(chooser(wrapper).attributes('aria-describedby')).toBeUndefined()
  })

  it.each(['Cancelar', 'Aplicar selección'])('tras «%s» el foco vuelve al botón que abrió', async (label) => {
    const wrapper: VueWrapper = mount(NebulaObjectPicker, {
      props: { title: 'Elementos', items, modelValue: [] },
      global: { stubs: { teleport: true } },
      attachTo: document.body,
    })
    ;(chooser(wrapper).element as HTMLElement).focus()
    await open(wrapper)
    ;(button(wrapper, label).element as HTMLElement).focus()
    await button(wrapper, label).trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(chooser(wrapper).element)
  })
})

describe('NebulaObjectPicker densidad', () => {
  const FILE = 'components/NebulaObjectPicker.vue'

  it('las filas y los chips salen de los tokens y el botón de quitar mide al menos el objetivo táctil', () => {
    expect(declaredIn(FILE, '.list li', 'min-height')).toBe('var(--h-option)')
    expect(declaredIn(FILE, '.list li', 'padding')).toBe('var(--sp-2) var(--sp-3)')
    expect(declaredIn(FILE, '.chips', 'gap')).toBe('var(--sp-2)')
    expect(declaredIn('components/internal/TagChip.vue', '.tag-chip.is-tinted .tag-chip-remove', 'width')).toBe('var(--tap)')
    expect(sfcStyle(FILE)).not.toMatch(/\b(padding|gap|max-height):\s*\d+px/)
  })
})
