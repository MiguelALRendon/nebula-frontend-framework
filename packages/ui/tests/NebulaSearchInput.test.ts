import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaSearchInput from '../src/components/NebulaSearchInput.vue'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.useRealTimers()
})

function search(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaSearchInput, {
    props: {
      label: 'Buscar clientes',
      modelValue: '',
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const field = (w: VueWrapper) => w.find('input')
const searches = (w: VueWrapper) => w.emitted('search')?.map((args) => args[0])
const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}

describe('NebulaSearchInput retardo', () => {
  it('tres teclas seguidas emiten un solo search pasados 300 ms', async () => {
    const w = search()
    await field(w).setValue('a')
    await field(w).setValue('ab')
    await field(w).setValue('abc')
    expect(searches(w)).toBeUndefined()
    vi.advanceTimersByTime(299)
    expect(searches(w)).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(searches(w)).toEqual(['abc'])
  })

  it('cada tecla reinicia el retardo', async () => {
    const w = search()
    await field(w).setValue('a')
    vi.advanceTimersByTime(250)
    await field(w).setValue('ab')
    vi.advanceTimersByTime(250)
    expect(searches(w)).toBeUndefined()
    vi.advanceTimersByTime(50)
    expect(searches(w)).toEqual(['ab'])
  })

  it.each([0, -5, Number.NaN])('con retardo %s busca de inmediato', async (debounce) => {
    const w = search({ debounce })
    await field(w).setValue('a')
    expect(searches(w)).toEqual(['a'])
  })

  it('el retardo configurable se respeta', async () => {
    const w = search({ debounce: 1000 })
    await field(w).setValue('a')
    vi.advanceTimersByTime(999)
    expect(searches(w)).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(searches(w)).toEqual(['a'])
  })

  it('escribir y limpiar antes del retardo solo busca la cadena vacía', async () => {
    const w = search()
    await field(w).setValue('abc')
    await w.find('.si-clear').trigger('click')
    vi.advanceTimersByTime(1000)
    expect(searches(w)).toEqual([''])
  })

  it('Enter busca sin esperar y cancela la búsqueda pendiente', async () => {
    const w = search()
    await field(w).setValue('abc')
    await field(w).trigger('keydown', { key: 'Enter' })
    expect(searches(w)).toEqual(['abc'])
    vi.advanceTimersByTime(1000)
    expect(searches(w)).toEqual(['abc'])
  })

  it('desmontar con el temporizador pendiente no busca', async () => {
    const w = search()
    await field(w).setValue('abc')
    w.unmount()
    wrapper = undefined
    vi.advanceTimersByTime(1000)
    expect(searches(w)).toBeUndefined()
  })

  it('v-model se actualiza de inmediato aunque search espere', async () => {
    const w = search()
    await field(w).setValue('a')
    expect(w.emitted('update:modelValue')).toEqual([['a']])
  })
})

describe('NebulaSearchInput limpiar', () => {
  it('sin texto no hay botón y con texto sí', async () => {
    const w = search()
    expect(w.find('.si-clear').exists()).toBe(false)
    await w.setProps({ modelValue: 'a' })
    expect(w.find('.si-clear').exists()).toBe(true)
  })

  it('el clic vacía, emite clear y search vacío y enfoca el campo', async () => {
    const w = search({ modelValue: 'hola' })
    await w.find('.si-clear').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['']])
    expect(w.emitted('clear')).toHaveLength(1)
    expect(searches(w)).toEqual([''])
    expect(document.activeElement).toBe(field(w).element)
  })

  it('Escape con texto hace lo mismo y se cancela', async () => {
    const w = search({ modelValue: 'hola' })
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    field(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('clear')).toHaveLength(1)
    expect(searches(w)).toEqual([''])
  })

  it('Escape sin texto no hace nada', async () => {
    const w = search()
    await field(w).trigger('keydown', { key: 'Escape' })
    expect(w.emitted('clear')).toBeUndefined()
    expect(searches(w)).toBeUndefined()
  })

  it('el botón tiene etiqueta accesible del diccionario y un icono close', () => {
    const w = search({ modelValue: 'a' }, { provide: provideI18n(echoI18n) })
    expect(w.find('.si-clear').attributes('aria-label')).toBe('⟦nebula.searchinput.clear⟧')
    expect(w.find('.si-clear').findComponent(NebulaIcon).props('name')).toBe('close')
    expect(w.find('.si-clear').attributes('type')).toBe('button')
  })

  it('deshabilitado bloquea el botón', () => {
    expect(search({ modelValue: 'a', disabled: true }).find('.si-clear').attributes('disabled')).toBeDefined()
  })
})

describe('NebulaSearchInput atajo', () => {
  it('pulsar / fuera de un campo enfoca y cancela la tecla', () => {
    const w = search()
    const event = press('/')
    expect(document.activeElement).toBe(field(w).element)
    expect(event.defaultPrevented).toBe(true)
  })

  it('con otro campo enfocado no roba el foco', () => {
    const w = search()
    const other = document.createElement('input')
    document.body.append(other)
    other.focus()
    const event = press('/', {}, other)
    expect(document.activeElement).toBe(other)
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(field(w).element)
    other.remove()
  })

  it.each(['ctrlKey', 'metaKey', 'altKey'])('con %s no enfoca', (modifier) => {
    const w = search()
    press('/', { [modifier]: true })
    expect(document.activeElement).not.toBe(field(w).element)
  })

  it('un atajo distinto se respeta y el por defecto deja de valer', () => {
    const w = search({ shortcut: 's' })
    press('/')
    expect(document.activeElement).not.toBe(field(w).element)
    press('s')
    expect(document.activeElement).toBe(field(w).element)
  })

  it('deshabilitado no enfoca', () => {
    const w = search({ disabled: true })
    const event = press('/')
    expect(document.activeElement).not.toBe(field(w).element)
    expect(event.defaultPrevented).toBe(false)
  })

  it('tras desmontar no queda escucha', () => {
    const w = search()
    const input = field(w).element
    w.unmount()
    wrapper = undefined
    document.body.focus()
    const event = press('/')
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(input)
  })

  it('la ayuda del atajo se ve solo sin texto y sin deshabilitar', async () => {
    const w = search({}, { provide: provideI18n(echoI18n) })
    expect(w.find('.si-key').text()).toBe('/')
    expect(w.find('.si-key').attributes('title')).toBe('⟦nebula.searchinput.shortcut {"key":"/"}⟧')
    expect(field(w).attributes('aria-keyshortcuts')).toBe('/')
    await w.setProps({ modelValue: 'a' })
    expect(w.find('.si-key').exists()).toBe(false)
    await w.setProps({ modelValue: '', disabled: true })
    expect(w.find('.si-key').exists()).toBe(false)
    await w.setProps({ disabled: false, shortcut: '' })
    expect(w.find('.si-key').exists()).toBe(false)
    expect(field(w).attributes('aria-keyshortcuts')).toBeUndefined()
  })
})

describe('NebulaSearchInput estructura', () => {
  it('es una región de búsqueda con nombre accesible y campo de tipo search', () => {
    const w = search()
    expect(w.attributes('role')).toBe('search')
    expect(w.attributes('aria-label')).toBe('Buscar clientes')
    expect(field(w).attributes('type')).toBe('search')
    expect(field(w).attributes('aria-label')).toBe('Buscar clientes')
    expect(w.findComponent(NebulaIcon).props('name')).toBe('search')
  })

  it('el marcador de posición sale del diccionario salvo que se pase uno', () => {
    expect(field(search({}, { provide: provideI18n(echoI18n) })).attributes('placeholder')).toBe('⟦nebula.searchinput.placeholder⟧')
    expect(field(search({ placeholder: 'Nombre' })).attributes('placeholder')).toBe('Nombre')
  })

  it('deshabilitado bloquea el campo', () => {
    const w = search({ disabled: true })
    expect(field(w).attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })
})

describe('NebulaSearchInput camino feliz', () => {
  it('teclear ab y esperar 300 ms emite una sola búsqueda', async () => {
    const w = search()
    await field(w).setValue('a')
    await field(w).setValue('ab')
    vi.advanceTimersByTime(300)
    expect(searches(w)).toEqual(['ab'])
  })
})

describe('NebulaSearchInput en inglés', () => {
  it('el marcador, el botón y la ayuda se traducen', async () => {
    const { createI18n } = await import('../src/utils/i18n')
    const w = search({ modelValue: '' }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(field(w).attributes('placeholder')).toBe('Search…')
    expect(w.find('.si-key').attributes('title')).toBe('Press / to search')
    await w.setProps({ modelValue: 'a' })
    expect(w.find('.si-clear').attributes('aria-label')).toBe('Clear search')
  })

  it('reenvía id y atributos de combobox al campo y avisa el envío sin composición', async () => {
    const view = mount(NebulaSearchInput, {
      props: { label: 'Buscar', id: 'mi-campo', inputAttrs: { role: 'combobox', 'aria-expanded': false }, hint: 'Ctrl K', shortcut: '' },
    })
    const field = view.find('input')
    expect(field.attributes('id')).toBe('mi-campo')
    expect(field.attributes('role')).toBe('combobox')
    expect(field.attributes('aria-expanded')).toBe('false')
    expect(view.find('kbd').text()).toBe('Ctrl K')
    await field.trigger('keydown', { key: 'Enter', isComposing: true })
    await field.trigger('keydown', { key: 'Enter' })
    expect(view.emitted('submit')).toEqual([['']])
    view.unmount()
  })
})
