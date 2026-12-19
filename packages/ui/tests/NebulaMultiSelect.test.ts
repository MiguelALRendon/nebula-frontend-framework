import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaMultiSelect from '../src/components/NebulaMultiSelect.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'

const OPTIONS = [
  { value: 'alv', label: 'Álvaro' },
  { value: 'mar', label: 'María' },
  { value: 'mat', label: 'Mateo' },
  { value: 'luc', label: 'Lucía', disabled: true },
]

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const settle = async () => {
  for (let index = 0; index < 4; index += 1) await nextTick()
}

function multi(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaMultiSelect, {
    props: {
      label: 'Responsables',
      options: OPTIONS,
      modelValue: [],
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string[] }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const input = (w: VueWrapper) => w.find('input')
const pop = () => document.body.querySelector<HTMLElement>('.ms-pop')
const rows = () => [...document.body.querySelectorAll<HTMLElement>('[role=option]')]
const labels = () => rows().map((row) => row.querySelector('.ms-text')!.textContent)
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const press = async (w: VueWrapper, key: string, target?: Element) => {
  const element = target ?? input(w).element
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  element.dispatchEvent(event)
  await settle()
  return event
}
const open = async (w: VueWrapper) => {
  await input(w).trigger('click')
  await settle()
}
const chips = (w: VueWrapper) => w.findAll('.tag-chip-text').map((chip) => chip.text())

describe('NebulaMultiSelect máximo', () => {
  it('con max alcanzado las opciones no elegidas quedan deshabilitadas y no se agregan', async () => {
    const w = multi({ modelValue: ['alv', 'mar'], max: 2 })
    await open(w)
    expect(rows()[2].getAttribute('aria-disabled')).toBe('true')
    rows()[2].click()
    await settle()
    expect(models(w)).toBeUndefined()
  })

  it('con max alcanzado una opción elegida todavía se puede quitar', async () => {
    const w = multi({ modelValue: ['alv', 'mar'], max: 2 })
    await open(w)
    expect(rows()[0].hasAttribute('aria-disabled')).toBe(false)
    rows()[0].click()
    await settle()
    expect(models(w)).toEqual([['mar']])
  })

  it('con max alcanzado se anuncia «Máximo alcanzado» y describe el campo', () => {
    const w = multi({ modelValue: ['alv', 'mar'], max: 2 })
    const note = w.find('.ms-note')
    expect(note.text()).toBe('Máximo alcanzado')
    expect(note.attributes('role')).toBe('status')
    expect(input(w).attributes('aria-describedby')).toBe(note.attributes('id'))
  })

  it('por debajo del máximo no hay aviso ni opciones bloqueadas', async () => {
    const w = multi({ modelValue: ['alv'], max: 2 })
    expect(w.find('.ms-note').exists()).toBe(false)
    await open(w)
    expect(rows()[2].hasAttribute('aria-disabled')).toBe(false)
  })

  it('el contador «n de max» usa cifras tabulares', () => {
    const w = multi({ modelValue: ['alv'], max: 3 })
    expect(w.find('.ms-count').text()).toBe('1 de 3')
    expect(w.find('.ms-count').classes()).toContain('n-num')
  })

  it('sin max no hay contador', () => {
    expect(multi().find('.ms-count').exists()).toBe(false)
  })

  it('una opción deshabilitada no se elige y se marca', async () => {
    const w = multi()
    await open(w)
    expect(rows()[3].getAttribute('aria-disabled')).toBe('true')
    rows()[3].click()
    await settle()
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaMultiSelect búsqueda interna', () => {
  it('«ALVARO» encuentra «Álvaro» sin distinguir mayúsculas ni acentos', async () => {
    const w = multi()
    await input(w).setValue('ALVARO')
    await settle()
    expect(labels()).toEqual(['Álvaro'])
  })

  it('«maria» encuentra «María»', async () => {
    const w = multi()
    await input(w).setValue('maria')
    await settle()
    expect(labels()).toEqual(['María'])
  })

  it('la consulta vacía muestra todas las opciones', async () => {
    const w = multi()
    await open(w)
    expect(labels()).toEqual(['Álvaro', 'María', 'Mateo', 'Lucía'])
  })

  it('sin coincidencias muestra «Sin resultados» y oculta el listbox', async () => {
    const w = multi()
    await input(w).setValue('zzz')
    await settle()
    expect(pop()!.querySelector('[role=status]')!.textContent).toBe('Sin resultados')
    expect(document.body.querySelector<HTMLElement>('[role=listbox]')!.hidden).toBe(true)
  })

  it('con coincidencias no muestra «Sin resultados»', async () => {
    const w = multi()
    await open(w)
    expect(pop()!.querySelector('[role=status]')).toBeNull()
    expect(document.body.querySelector<HTMLElement>('[role=listbox]')!.hidden).toBe(false)
  })

  it('con searchable en falso el campo es de solo lectura y no filtra', async () => {
    const w = multi({ searchable: false })
    expect(input(w).attributes('readonly')).toBeDefined()
    await input(w).setValue('zzz')
    await settle()
    expect(labels()).toHaveLength(4)
  })

  it('por defecto el campo admite escritura', () => {
    expect(input(multi()).attributes('readonly')).toBeUndefined()
  })

  it('no usa red ni almacenamiento', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const w = multi()
    await input(w).setValue('ma')
    await settle()
    rows()[0].click()
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaMultiSelect.vue'), 'utf8')
    expect(source).not.toMatch(/fetch|XMLHttpRequest|localStorage|sessionStorage|lucide/)
  })
})

describe('NebulaMultiSelect quitar etiquetas', () => {
  it('Backspace con el cursor al inicio quita la última etiqueta', async () => {
    const w = multi({ modelValue: ['alv', 'mar'] })
    const event = await press(w, 'Backspace')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toEqual([['alv']])
  })

  it('Backspace con texto y el cursor después del inicio no quita etiquetas', async () => {
    const w = multi({ modelValue: ['alv'] })
    await input(w).setValue('ma')
    const field = input(w).element as HTMLInputElement
    field.setSelectionRange(2, 2)
    const event = await press(w, 'Backspace')
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })

  it('Backspace con texto seleccionado desde el inicio no quita etiquetas', async () => {
    const w = multi({ modelValue: ['alv'] })
    await input(w).setValue('ma')
    ;(input(w).element as HTMLInputElement).setSelectionRange(0, 2)
    await press(w, 'Backspace')
    expect(models(w)).toBeUndefined()
  })

  it('Backspace sin etiquetas no emite', async () => {
    const w = multi()
    await press(w, 'Backspace')
    expect(models(w)).toBeUndefined()
  })

  it('el botón quitar elimina esa etiqueta, devuelve el foco al campo y tiene nombre', async () => {
    const w = multi({ modelValue: ['alv', 'mar'] })
    const remove = w.findAll('.tag-chip-remove')[0]
    expect(remove.attributes('aria-label')).toBe('Quitar Álvaro')
    await remove.trigger('click')
    expect(models(w)).toEqual([['mar']])
    expect(document.activeElement).toBe(input(w).element)
    expect(document.body.querySelector('.ms-pop')).toBeNull()
  })

  it('Delete sobre una etiqueta enfocada la quita', async () => {
    const w = multi({ modelValue: ['alv', 'mar'] })
    await press(w, 'Delete', w.findAll('.tag-chip-remove')[1].element)
    expect(models(w)).toEqual([['alv']])
  })

  it('Backspace sobre una etiqueta enfocada también la quita', async () => {
    const w = multi({ modelValue: ['alv', 'mar'] })
    const event = await press(w, 'Backspace', w.findAll('.tag-chip-remove')[0].element)
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toEqual([['mar']])
  })

  it('las flechas recorren las etiquetas y vuelven al campo', async () => {
    const w = multi({ modelValue: ['alv', 'mar'] })
    input(w).element.focus()
    await press(w, 'ArrowLeft')
    const [first, second] = w.findAll('.tag-chip-remove').map((item) => item.element)
    expect(document.activeElement).toBe(second)
    await press(w, 'ArrowLeft', second)
    expect(document.activeElement).toBe(first)
    const stay = await press(w, 'ArrowLeft', first)
    expect(stay.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(first)
    await press(w, 'ArrowRight', first)
    expect(document.activeElement).toBe(second)
    await press(w, 'ArrowRight', second)
    expect(document.activeElement).toBe(input(w).element)
  })

  it('otra tecla sobre una etiqueta no hace nada', async () => {
    const w = multi({ modelValue: ['alv'] })
    const event = await press(w, 'a', w.find('.tag-chip-remove').element)
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })

  it('ArrowLeft con texto y el cursor al final no sale del campo', async () => {
    const w = multi({ modelValue: ['alv'] })
    await input(w).setValue('ma')
    input(w).element.focus()
    ;(input(w).element as HTMLInputElement).setSelectionRange(2, 2)
    await press(w, 'ArrowLeft')
    expect(document.activeElement).toBe(input(w).element)
  })

  it('una etiqueta de un valor fuera de las opciones muestra el valor', () => {
    expect(chips(multi({ modelValue: ['zzz'] }))).toEqual(['zzz'])
  })

  it('deshabilitado no quita etiquetas ni abre', async () => {
    const w = multi({ modelValue: ['alv'], disabled: true })
    expect(w.find('.tag-chip-remove').attributes('disabled')).toBeDefined()
    ;(w.vm as unknown as { $: { setupState: { remove: (value: string) => void } } }).$.setupState.remove('alv')
    expect(models(w)).toBeUndefined()
    await open(w)
    expect(pop()).toBeNull()
  })
})

describe('NebulaMultiSelect teclado y ARIA', () => {
  it('el listbox es múltiple y el campo es un combobox con lista', async () => {
    const w = multi({ required: true })
    expect(input(w).attributes('role')).toBe('combobox')
    expect(input(w).attributes('aria-autocomplete')).toBe('list')
    expect(input(w).attributes('aria-expanded')).toBe('false')
    expect(input(w).attributes('aria-required')).toBe('true')
    expect(w.find('label').text()).toContain('*')
    await open(w)
    const list = document.body.querySelector('[role=listbox]')!
    expect(list.getAttribute('aria-multiselectable')).toBe('true')
    expect(input(w).attributes('aria-controls')).toBe(list.id)
    expect(input(w).attributes('aria-expanded')).toBe('true')
    expect(list.getAttribute('aria-labelledby')).toBe(w.find('label').attributes('id'))
  })

  it('sin required no lleva asterisco ni aria-required', () => {
    const w = multi()
    expect(w.find('label').text()).toBe('Responsables')
    expect(input(w).attributes('aria-required')).toBeUndefined()
  })

  it('ArrowDown abre con la primera activa y Enter agrega sin cerrar', async () => {
    const w = multi()
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    expect(models(w)).toEqual([['mar']])
    expect(pop()).not.toBeNull()
    expect(rows()[1].getAttribute('aria-selected')).toBe('true')
    expect(rows()[1].querySelector('.n-icon')).not.toBeNull()
  })

  it('ArrowUp da la vuelta al final y ArrowDown al inicio', async () => {
    const w = multi()
    await press(w, 'ArrowUp')
    await press(w, 'ArrowUp')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[3].id)
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('Home y End saltan a los extremos con una opción activa', async () => {
    const w = multi()
    await press(w, 'ArrowDown')
    await press(w, 'End')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[3].id)
    await press(w, 'Home')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('Home sin opción activa no se intercepta', async () => {
    const w = multi()
    await open(w)
    expect((await press(w, 'Home')).defaultPrevented).toBe(false)
  })

  it('Enter sobre la opción elegida la quita', async () => {
    const w = multi({ modelValue: ['alv'] })
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    expect(models(w)).toEqual([[]])
  })

  it('Enter sin opción activa se intercepta pero no cambia nada', async () => {
    const w = multi()
    await open(w)
    const event = await press(w, 'Enter')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toBeUndefined()
  })

  it('Enter y Escape con la lista cerrada no se interceptan', async () => {
    const w = multi()
    expect((await press(w, 'Enter')).defaultPrevented).toBe(false)
    expect((await press(w, 'Escape')).defaultPrevented).toBe(false)
  })

  it('Escape cierra, vacía la consulta y conserva el foco', async () => {
    const w = multi()
    input(w).element.focus()
    await input(w).setValue('ma')
    await settle()
    await press(w, 'Escape')
    expect(pop()).toBeNull()
    expect((input(w).element as HTMLInputElement).value).toBe('')
    expect(document.activeElement).toBe(input(w).element)
  })

  it('elegir varias por clic agrega en orden y vacía la consulta', async () => {
    const w = multi()
    await input(w).setValue('ma')
    await settle()
    rows()[0].click()
    await settle()
    expect((input(w).element as HTMLInputElement).value).toBe('')
    rows()[2].click()
    await settle()
    expect(models(w)).toEqual([['mar'], ['mar', 'mat']])
    expect(chips(w)).toEqual(['María', 'Mateo'])
  })

  it('una lista sin resultados ignora las flechas', async () => {
    const w = multi({ options: [] })
    await press(w, 'ArrowDown')
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBeUndefined()
  })

  it('si la búsqueda reduce la lista la opción activa se ajusta', async () => {
    const w = multi()
    await press(w, 'ArrowDown')
    await press(w, 'End')
    await input(w).setValue('mat')
    await settle()
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('el clic en el campo enfoca y abre; en la flecha con la lista abierta cierra', async () => {
    const w = multi()
    await w.find('.ms-field').trigger('click')
    await settle()
    expect(document.activeElement).toBe(input(w).element)
    expect(pop()).not.toBeNull()
    await w.find('.ms-chev').trigger('click')
    await settle()
    expect(pop()).toBeNull()
  })

  it('el clic en un botón quitar no abre la lista', async () => {
    const w = multi({ modelValue: ['alv'] })
    await w.find('.tag-chip-remove').trigger('click')
    await settle()
    expect(pop()).toBeNull()
  })

  it('Tab fuera del campo cierra la lista y hacia un botón quitar no', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    const w = multi({ modelValue: ['alv'] })
    await open(w)
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: w.find('.tag-chip-remove').element }))
    await settle()
    expect(pop()).not.toBeNull()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await settle()
    expect(pop()).toBeNull()
  })

  it('un mousedown dentro de la lista no quita el foco al campo', async () => {
    const w = multi()
    await open(w)
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    rows()[0].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('la lista se coloca fija con el ancho del campo', async () => {
    const w = multi()
    vi.spyOn(w.find('.ms-field').element, 'getBoundingClientRect').mockReturnValue({
      left: 20,
      top: 10,
      bottom: 54,
      right: 320,
      width: 300,
      height: 44,
      x: 20,
      y: 10,
      toJSON: () => ({}),
    })
    await open(w)
    expect(pop()!.style.width).toBe('300px')
    expect(pop()!.style.left).toBe('20px')
  })

  it('el placeholder solo aparece sin etiquetas', () => {
    expect(input(multi({ placeholder: 'Elige' })).attributes('placeholder')).toBe('Elige')
    wrapper!.unmount()
    expect(input(multi({ placeholder: 'Elige', modelValue: ['alv'] })).attributes('placeholder')).toBeUndefined()
  })
})

describe('NebulaMultiSelect estados y textos', () => {
  it('el error se anuncia con alerta, icono y texto y marca el campo', () => {
    const w = multi({ error: 'Elige al menos uno', max: 1, modelValue: ['alv'] })
    const note = w.find('.ms-note')
    expect(note.attributes('role')).toBe('alert')
    expect(note.text()).toBe('Elige al menos uno')
    expect(note.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(input(w).attributes('aria-invalid')).toBe('true')
    expect(input(w).attributes('aria-describedby')).toBe(note.attributes('id'))
  })

  it('la ayuda describe el campo y sin nada no hay descripción', () => {
    const w = multi({ hint: 'Puedes elegir varios' })
    expect(w.find('.ms-note').text()).toBe('Puedes elegir varios')
    expect(input(w).attributes('aria-describedby')).toBe(w.find('.ms-note').attributes('id'))
    wrapper!.unmount()
    const bare = multi()
    expect(input(bare).attributes('aria-describedby')).toBeUndefined()
    expect(input(bare).attributes('aria-invalid')).toBeUndefined()
  })

  it('con el diccionario eco los textos propios salen del diccionario', async () => {
    const w = multi({ modelValue: ['alv'], max: 1 }, { provide: provideI18n(echoI18n) })
    expect(w.find('.tag-chip-remove').attributes('aria-label')).toBe('⟦nebula.multiSelect.remove {"label":"Álvaro"}⟧')
    expect(w.find('.ms-note').text()).toBe('⟦nebula.multiSelect.maxReached⟧')
    expect(w.find('.ms-count').text()).toBe('⟦nebula.multiSelect.count {"n":1,"max":1}⟧')
    await input(w).setValue('zzz')
    await settle()
    expect(pop()!.textContent).toContain('⟦nebula.multiSelect.empty⟧')
  })

  it('en inglés se traducen los cuatro textos', async () => {
    const w = multi({ modelValue: ['alv'], max: 1 }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    expect(w.find('.tag-chip-remove').attributes('aria-label')).toBe('Remove Álvaro')
    expect(w.find('.ms-note').text()).toBe('Maximum reached')
    expect(w.find('.ms-count').text()).toBe('1 of 1')
    await input(w).setValue('zzz')
    await settle()
    expect(pop()!.textContent).toContain('No results')
  })

  it('usa los iconos down, close y check del registro', async () => {
    const w = multi({ modelValue: ['alv'] })
    await open(w)
    const names = w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))
    expect(names).toEqual(expect.arrayContaining(['down', 'close', 'check']))
  })
})

describe('NebulaMultiSelect camino feliz', () => {
  it('abrir, filtrar, elegir dos y quitar una', async () => {
    const w = multi()
    await input(w).setValue('ma')
    await settle()
    rows()[0].click()
    await settle()
    await input(w).setValue('ma')
    await settle()
    rows()[1].click()
    await settle()
    expect(chips(w)).toEqual(['María', 'Mateo'])
    await w.findAll('.tag-chip-remove')[0].trigger('click')
    expect(chips(w)).toEqual(['Mateo'])
  })
})

describe('ventana baja', () => {
  it('la lista se acota al espacio disponible bajo el campo sin taparlo', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(200)
    const w = multi()
    vi.spyOn(w.find('.ms-field').element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 60,
      bottom: 104,
      right: 300,
      width: 300,
      height: 44,
      x: 0,
      y: 60,
      toJSON: () => ({}),
    })
    await w.find('input').trigger('click')
    for (let index = 0; index < 4; index += 1) await nextTick()
    const pop = document.body.querySelector<HTMLElement>('.n-popover')!
    expect(pop.style.maxHeight).toBe('80px')
    expect(pop.style.top).toBe('112px')
  })
})

describe('NebulaMultiSelect anuncios', () => {
  const live = (w: VueWrapper) => w.find('.ms-live')

  it('es una región viva atenta y vacía al montar', () => {
    const region = live(multi({ modelValue: ['alv'] }))
    expect(region.attributes()).toMatchObject({ 'aria-live': 'polite', 'aria-atomic': 'true' })
    expect(region.classes()).toContain('sr-only')
    expect(region.text()).toBe('')
  })

  it('anuncia al elegir con Enter, al desmarcar, con Backspace y con el botón de quitar', async () => {
    const w = multi()
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    expect(live(w).text()).toBe('Agregado: Álvaro')
    await press(w, 'Enter')
    expect(live(w).text()).toBe('Quitado: Álvaro')
    await w.setProps({ modelValue: ['mar', 'mat'] })
    await press(w, 'Escape')
    await press(w, 'Backspace')
    expect(live(w).text()).toBe('Quitado: Mateo')
    await w.find('.tag-chip-remove').trigger('click')
    expect(live(w).text()).toBe('Quitado: María')
  })

  it('en inglés', async () => {
    const w = multi({}, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await open(w)
    rows()[1].click()
    await settle()
    expect(live(w).text()).toBe('Added: María')
    await w.find('.tag-chip-remove').trigger('click')
    expect(live(w).text()).toBe('Removed: María')
  })
})

describe('NebulaMultiSelect dentro de una ventana (capas)', () => {
  it('la lista queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() =>
      h(NebulaMultiSelect, {
        options: [
          { value: 'a', label: 'Alfa' },
          { value: 'b', label: 'Beta' },
        ],
        label: 'Letra',
      }),
    )
    const input = node('[role=combobox]')!
    input.focus()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await flushPromises()
    expect(levelOf(node('.n-popover')!)).toBeGreaterThan(dialogLevel())
    await escape(input)
    expect(node('.n-popover')).toBeNull()
    expect(open.value).toBe(true)
    await escape(input)
    expect(open.value).toBe(false)
    view.unmount()
  })
})
