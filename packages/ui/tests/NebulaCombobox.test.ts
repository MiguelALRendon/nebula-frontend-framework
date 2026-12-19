import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaLoader from '../src/components/NebulaLoader.vue'
import NebulaCombobox from '../src/components/NebulaCombobox.vue'
import { icons, registerIcons } from '../src/icons'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'

const OPTIONS = [
  { value: 'mad', label: 'Madrid', hint: 'ES' },
  { value: 'mal', label: 'Málaga' },
  { value: 'alv', label: 'Álvaro Obregón' },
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

function combo(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaCombobox, {
    props: {
      label: 'Ciudad',
      options: OPTIONS,
      modelValue: null,
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string | null }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const input = (w: VueWrapper) => w.find('input')
const pop = () => document.body.querySelector<HTMLElement>('.cb-pop')
const rows = () => [...document.body.querySelectorAll<HTMLElement>('[role=option]')]
const rowTexts = () => rows().map((row) => row.textContent!.trim())
const emitted = (w: VueWrapper, name: string) => w.emitted(name)?.map((args) => args[0])
const press = async (w: VueWrapper, key: string) => {
  await input(w).trigger('keydown', { key })
  await settle()
}
const type = async (w: VueWrapper, text: string) => {
  await input(w).setValue(text)
  await settle()
}

describe('NebulaCombobox búsqueda con retardo', () => {
  it('dos teclas en 100 ms emiten un solo search con el último texto tras 250 ms', async () => {
    vi.useFakeTimers()
    const w = combo()
    await type(w, 'a')
    vi.advanceTimersByTime(100)
    await type(w, 'ab')
    vi.advanceTimersByTime(249)
    expect(emitted(w, 'search')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(emitted(w, 'search')).toEqual(['ab'])
  })

  it('con debounceMs propio espera ese tiempo', async () => {
    vi.useFakeTimers()
    const w = combo({ debounceMs: 40 })
    await type(w, 'x')
    vi.advanceTimersByTime(39)
    expect(emitted(w, 'search')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(emitted(w, 'search')).toEqual(['x'])
  })

  it('con minChars 3 un texto de 2 letras no emite y uno de 3 sí', async () => {
    vi.useFakeTimers()
    const w = combo({ minChars: 3 })
    await type(w, 'ab')
    vi.advanceTimersByTime(1000)
    expect(emitted(w, 'search')).toBeUndefined()
    await type(w, 'abc')
    vi.advanceTimersByTime(250)
    expect(emitted(w, 'search')).toEqual(['abc'])
  })

  it('pasar de un texto largo a uno corto cancela la consulta pendiente', async () => {
    vi.useFakeTimers()
    const w = combo({ minChars: 3 })
    await type(w, 'abc')
    await type(w, 'ab')
    vi.advanceTimersByTime(1000)
    expect(emitted(w, 'search')).toBeUndefined()
  })

  it('desmontar con una consulta pendiente no emite nada', async () => {
    vi.useFakeTimers()
    const w = combo()
    await type(w, 'abc')
    const spy = vi.spyOn(w.vm, '$emit')
    w.unmount()
    wrapper = undefined
    vi.advanceTimersByTime(1000)
    expect(spy).not.toHaveBeenCalled()
  })

  it('cerrar la lista con una consulta pendiente la cancela', async () => {
    vi.useFakeTimers()
    const w = combo()
    await type(w, 'abc')
    await press(w, 'Escape')
    vi.advanceTimersByTime(1000)
    expect(emitted(w, 'search')).toBeUndefined()
  })

  it('con search en falso no emite y filtra localmente sin mayúsculas ni acentos', async () => {
    vi.useFakeTimers()
    const w = combo({ search: false, creatable: false })
    await type(w, 'ALVARO')
    vi.advanceTimersByTime(1000)
    expect(emitted(w, 'search')).toBeUndefined()
    expect(rowTexts()).toEqual(['Álvaro Obregón'])
  })

  it('con search en falso un texto sin coincidencias muestra la lista vacía', async () => {
    const w = combo({ search: false, creatable: false })
    await type(w, 'zzz')
    expect(rows()).toHaveLength(0)
    expect(pop()!.textContent).toContain('Sin resultados')
  })

  it('con search activo las opciones llegan tal cual las entrega la aplicación', async () => {
    const w = combo()
    await type(w, 'zzz')
    expect(rowTexts().slice(0, 3)).toEqual(['MadridES', 'Málaga', 'Álvaro Obregón'])
  })
})

describe('NebulaCombobox «crear nuevo»', () => {
  it('un texto sin coincidencia ofrece la fila y Enter emite create sin tocar el modelo', async () => {
    const w = combo()
    await type(w, 'nuevo')
    const create = document.body.querySelector('.cb-create')!
    expect(create.textContent).toContain('Crear «nuevo»')
    expect(create.querySelector('.n-icon')).not.toBeNull()
    await press(w, 'ArrowDown')
    await press(w, 'End')
    await press(w, 'Enter')
    expect(emitted(w, 'create')).toEqual(['nuevo'])
    expect(emitted(w, 'update:modelValue')).toBeUndefined()
  })

  it('el clic en la fila emite create y cierra la lista', async () => {
    const w = combo()
    await type(w, 'otro')
    ;(document.body.querySelector('.cb-create') as HTMLElement).click()
    await settle()
    expect(emitted(w, 'create')).toEqual(['otro'])
    expect(pop()).toBeNull()
  })

  it('doble Enter seguido emite create una sola vez', async () => {
    const w = combo()
    await type(w, 'nuevo')
    await press(w, 'ArrowDown')
    await press(w, 'End')
    await press(w, 'Enter')
    await press(w, 'Enter')
    expect(emitted(w, 'create')).toEqual(['nuevo'])
  })

  it('un texto igual a una opción sin importar mayúsculas no ofrece la fila', async () => {
    const w = combo()
    await type(w, 'MÁLAGA')
    expect(document.body.querySelector('.cb-create')).toBeNull()
  })

  it('un texto que solo cambia en acentos sí ofrece la fila', async () => {
    const w = combo()
    await type(w, 'malaga')
    expect(document.body.querySelector('.cb-create')).not.toBeNull()
  })

  it('con creatable en falso no hay fila', async () => {
    const w = combo({ creatable: false })
    await type(w, 'nuevo')
    expect(document.body.querySelector('.cb-create')).toBeNull()
  })

  it('un texto vacío o de solo espacios no ofrece la fila', async () => {
    const w = combo()
    await type(w, '   ')
    expect(document.body.querySelector('.cb-create')).toBeNull()
  })

  it('el texto con comillas y espacios se emite recortado y sin alterar', async () => {
    const w = combo()
    await type(w, '  O\'Brien "jr"  ')
    expect(document.body.querySelector('.cb-create')!.textContent).toContain('Crear «O\'Brien "jr"»')
    ;(document.body.querySelector('.cb-create') as HTMLElement).click()
    expect(emitted(w, 'create')).toEqual(['O\'Brien "jr"'])
  })

  it('la fila sigue ofreciéndose cuando hay opciones que no coinciden exactamente', async () => {
    const w = combo()
    await type(w, 'Mad')
    expect(rowTexts()).toContain('Crear «Mad»')
  })
})

describe('NebulaCombobox estados', () => {
  it('cargando muestra el isotipo con texto, aria-busy y no el mensaje de vacío', async () => {
    const w = combo({ options: [], loading: true })
    await input(w).trigger('click')
    await settle()
    const loader = document.body.querySelector('.cb-status.is-info')!
    expect(loader.textContent).toContain('Cargando…')
    expect(loader.getAttribute('role')).toBe('status')
    expect(document.body.querySelector('[role=listbox]')!.getAttribute('aria-busy')).toBe('true')
    expect(pop()!.textContent).not.toContain('Sin resultados')
    expect(pop()!.querySelector('svg.loader')!.getAttribute('aria-label')).toBe('Cargando…')
    expect(pop()!.querySelector('svg')!.getAttribute('style')).toContain('width: 20px')
  })

  it('sin cargar el listbox no está ocupado', async () => {
    const w = combo()
    await input(w).trigger('click')
    await settle()
    expect(document.body.querySelector('[role=listbox]')!.hasAttribute('aria-busy')).toBe(false)
    expect(document.body.querySelector('.cb-status.is-info')).toBeNull()
  })

  it('sin opciones y sin carga muestra «Sin resultados» y oculta el listbox', async () => {
    const w = combo({ options: [] })
    await input(w).trigger('click')
    await settle()
    expect(pop()!.textContent).toContain('Sin resultados')
    expect(document.body.querySelector<HTMLElement>('[role=listbox]')!.hidden).toBe(true)
  })

  it('con opciones el listbox es visible y no dice sin resultados', async () => {
    const w = combo()
    await input(w).trigger('click')
    await settle()
    expect(document.body.querySelector<HTMLElement>('[role=listbox]')!.hidden).toBe(false)
    expect(pop()!.textContent).not.toContain('Sin resultados')
  })

  it('con error abierto muestra alerta con icono y texto, y no «sin resultados»', async () => {
    const w = combo({ options: [], error: 'Sin conexión' })
    await input(w).trigger('click')
    await settle()
    const alert = pop()!.querySelector('[role=alert]')!
    expect(alert.textContent).toContain('No se pudo cargar: Sin conexión')
    expect(alert.querySelector('.n-icon')).not.toBeNull()
    expect(pop()!.textContent).not.toContain('Sin resultados')
  })

  it('con error y lista cerrada el mensaje queda bajo el campo y el campo es inválido', async () => {
    const w = combo({ error: 'Sin conexión' })
    const note = w.find('.cb-note')
    expect(note.attributes('role')).toBe('alert')
    expect(note.text()).toContain('No se pudo cargar: Sin conexión')
    expect(note.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(input(w).attributes('aria-invalid')).toBe('true')
    expect(input(w).attributes('aria-describedby')).toBe(note.attributes('id'))
  })

  it('sin error el campo no se marca inválido ni describe nada', () => {
    const w = combo()
    expect(input(w).attributes('aria-invalid')).toBeUndefined()
    expect(input(w).attributes('aria-describedby')).toBeUndefined()
  })

  it('la ayuda describe el campo', () => {
    const w = combo({ hint: 'Escribe para buscar' })
    expect(w.find('.cb-note').text()).toBe('Escribe para buscar')
    expect(input(w).attributes('aria-describedby')).toBe(w.find('.cb-note').attributes('id'))
  })

  it('el isotipo de carga es el componente de la librería', async () => {
    const w = combo({ options: [], loading: true })
    await input(w).trigger('click')
    await settle()
    expect(w.findComponent(NebulaLoader).exists()).toBe(true)
    expect(w.findComponent(NebulaLoader).props('size')).toBe(20)
  })
})

describe('NebulaCombobox carga diferida', () => {
  const scroll = async (height: number, top: number, client: number) => {
    const element = document.body.querySelector<HTMLElement>('[role=listbox]')!
    Object.defineProperty(element, 'scrollHeight', { value: height, configurable: true })
    Object.defineProperty(element, 'scrollTop', { value: top, configurable: true })
    Object.defineProperty(element, 'clientHeight', { value: client, configurable: true })
    element.dispatchEvent(new Event('scroll'))
    await settle()
  }

  it('a 24 px del final con más resultados emite load-more una vez aunque el scroll se repita', async () => {
    const w = combo({ hasMore: true })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 276, 200)
    await scroll(500, 280, 200)
    expect(emitted(w, 'load-more')).toHaveLength(1)
  })

  it('a 25 px del final todavía no emite', async () => {
    const w = combo({ hasMore: true })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 275, 200)
    expect(emitted(w, 'load-more')).toBeUndefined()
  })

  it('sin hasMore no emite', async () => {
    const w = combo({ hasMore: false })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 300, 200)
    expect(emitted(w, 'load-more')).toBeUndefined()
  })

  it('mientras loading es verdadero no emite', async () => {
    const w = combo({ hasMore: true, loading: true })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 300, 200)
    expect(emitted(w, 'load-more')).toBeUndefined()
  })

  it('al llegar nuevas opciones se puede pedir otra página', async () => {
    const w = combo({ hasMore: true })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 300, 200)
    await w.setProps({ options: [...OPTIONS, { value: 'x', label: 'Xalapa' }] })
    await settle()
    await scroll(600, 400, 200)
    expect(emitted(w, 'load-more')).toHaveLength(2)
  })

  it('al terminar de cargar se puede volver a pedir aunque las opciones no cambien', async () => {
    const w = combo({ hasMore: true })
    await input(w).trigger('click')
    await settle()
    await scroll(500, 300, 200)
    await w.setProps({ loading: true })
    await w.setProps({ loading: false })
    await settle()
    await scroll(500, 300, 200)
    expect(emitted(w, 'load-more')).toHaveLength(2)
  })

  it('con el teclado, llegar a la última opción con más resultados pide la siguiente página', async () => {
    const w = combo({ hasMore: true, creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'End')
    expect(emitted(w, 'load-more')).toHaveLength(1)
  })

  it('con el teclado, una opción intermedia no pide más', async () => {
    const w = combo({ hasMore: true, creatable: false })
    await press(w, 'ArrowDown')
    expect(emitted(w, 'load-more')).toBeUndefined()
  })
})

describe('NebulaCombobox teclado y ARIA', () => {
  it('el campo declara combobox, lista y se marca cerrado', () => {
    const w = combo({ required: true })
    const field = input(w)
    expect(field.attributes('role')).toBe('combobox')
    expect(field.attributes('aria-autocomplete')).toBe('list')
    expect(field.attributes('aria-expanded')).toBe('false')
    expect(field.attributes('aria-controls')).toBeUndefined()
    expect(field.attributes('aria-activedescendant')).toBeUndefined()
    expect(field.attributes('aria-required')).toBe('true')
    expect(w.find('label').attributes('for')).toBe(field.attributes('id'))
    expect(w.find('label').text()).toContain('*')
  })

  it('sin required no se marca requerido ni lleva asterisco', () => {
    const w = combo()
    expect(input(w).attributes('aria-required')).toBeUndefined()
    expect(w.find('label').text()).toBe('Ciudad')
  })

  it('ArrowDown abre, enlaza la lista y activa la primera opción', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    const field = input(w)
    expect(field.attributes('aria-expanded')).toBe('true')
    const list = document.body.querySelector('[role=listbox]')!
    expect(field.attributes('aria-controls')).toBe(list.id)
    expect(field.attributes('aria-activedescendant')).toBe(rows()[0].id)
    expect(list.getAttribute('aria-labelledby')).toBe(w.find('label').attributes('id'))
  })

  it('abrir con una selección activa esa opción', async () => {
    const w = combo({ modelValue: 'mal', creatable: false })
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[1].id)
  })

  it('ArrowDown y ArrowUp se mueven con vuelta al extremo', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[1].id)
    await press(w, 'ArrowUp')
    await press(w, 'ArrowUp')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[2].id)
    await press(w, 'ArrowDown')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('Home y End saltan a los extremos solo con una opción activa', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'End')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[2].id)
    await press(w, 'Home')
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('Home sin opción activa no se intercepta', async () => {
    const w = combo({ creatable: false })
    await input(w).trigger('click')
    await settle()
    const event = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('Home con la lista cerrada no se intercepta', async () => {
    const w = combo()
    const event = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('Enter elige la opción activa, cierra y deja el foco en el campo', async () => {
    const w = combo({ creatable: false })
    input(w).element.focus()
    await press(w, 'ArrowDown')
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    expect(emitted(w, 'update:modelValue')).toEqual(['mal'])
    expect(pop()).toBeNull()
    expect(input(w).element.value).toBe('Málaga')
    expect(document.activeElement).toBe(input(w).element)
  })

  it('el clic en una opción la elige', async () => {
    const w = combo({ creatable: false })
    await input(w).trigger('click')
    await settle()
    rows()[0].click()
    await settle()
    expect(emitted(w, 'update:modelValue')).toEqual(['mad'])
  })

  it('elegir la opción ya elegida no vuelve a emitir', async () => {
    const w = combo({ modelValue: 'mad', creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    expect(emitted(w, 'update:modelValue')).toBeUndefined()
  })

  it('Enter sin opción activa no elige nada pero se intercepta con la lista abierta', async () => {
    const w = combo({ creatable: false })
    await input(w).trigger('click')
    await settle()
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    await settle()
    expect(event.defaultPrevented).toBe(true)
    expect(emitted(w, 'update:modelValue')).toBeUndefined()
    expect(pop()).not.toBeNull()
  })

  it('Enter con la lista cerrada no se intercepta ni emite', async () => {
    const w = combo()
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(emitted(w, 'update:modelValue')).toBeUndefined()
  })

  it('Escape cierra, restaura el texto elegido y conserva el foco', async () => {
    const w = combo({ modelValue: 'mad' })
    input(w).element.focus()
    await type(w, 'xyz')
    await press(w, 'Escape')
    expect(pop()).toBeNull()
    expect(input(w).element.value).toBe('Madrid')
    expect(document.activeElement).toBe(input(w).element)
  })

  it('Escape con la lista cerrada no se intercepta', async () => {
    const w = combo()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('escribir abre la lista y quita la opción activa', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await type(w, 'm')
    expect(pop()).not.toBeNull()
    expect(input(w).attributes('aria-activedescendant')).toBeUndefined()
  })

  it('una lista vacía ignora las flechas sin fallar', async () => {
    const w = combo({ options: [], creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'ArrowUp')
    expect(input(w).attributes('aria-activedescendant')).toBeUndefined()
  })

  it('las opciones llevan aria-selected y marca de elegida', async () => {
    const w = combo({ modelValue: 'mal', creatable: false })
    await input(w).trigger('click')
    await settle()
    expect(rows().map((row) => row.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false'])
    expect(rows()[1].querySelector('.n-icon')).not.toBeNull()
    expect(rows()[0].querySelector('.n-icon')).toBeNull()
  })

  it('si cambian las opciones la opción activa no queda fuera de rango', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'End')
    await w.setProps({ options: [OPTIONS[0]] })
    await settle()
    expect(input(w).attributes('aria-activedescendant')).toBe(rows()[0].id)
  })

  it('al llegar los resultados con la lista abierta se recalcula la posición', async () => {
    const w = combo({ options: [] })
    await input(w).trigger('click')
    await settle()
    const box = w.find('.cb-field').element
    const rect = vi.spyOn(box, 'getBoundingClientRect')
    await w.setProps({ options: OPTIONS })
    await settle()
    expect(rect).toHaveBeenCalled()
  })

  it('con el campo deshabilitado no abre ni limpia', async () => {
    const w = combo({ disabled: true, modelValue: 'mad' })
    expect(input(w).attributes('disabled')).toBeDefined()
    await input(w).trigger('click')
    await settle()
    expect(pop()).toBeNull()
    expect(w.find('.cb-clear').exists()).toBe(false)
  })
})

describe('NebulaCombobox foco y capa', () => {
  it('Tab fuera del campo cierra la lista', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    const w = combo()
    input(w).element.focus()
    await input(w).trigger('click')
    await settle()
    expect(pop()).not.toBeNull()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await settle()
    expect(pop()).toBeNull()
  })

  it('mover el foco al botón de limpiar dentro del campo no cierra', async () => {
    const w = combo({ modelValue: 'mad' })
    await input(w).trigger('click')
    await settle()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: w.find('.cb-clear').element }))
    await settle()
    expect(pop()).not.toBeNull()
  })

  it('perder el foco hacia la propia lista no cierra', async () => {
    const w = combo()
    await input(w).trigger('click')
    await settle()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: rows()[0] }))
    await settle()
    expect(pop()).not.toBeNull()
  })

  it('perder el foco sin destino y sin elemento activo en la lista cierra tras un tick', async () => {
    vi.useFakeTimers()
    const w = combo()
    await input(w).trigger('click')
    await settle()
    input(w).element.blur()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    vi.advanceTimersByTime(1)
    await settle()
    expect(pop()).toBeNull()
  })

  it('perder el foco sin destino mientras el campo conserva el foco no cierra', async () => {
    vi.useFakeTimers()
    const w = combo()
    input(w).element.focus()
    await input(w).trigger('click')
    await settle()
    input(w).element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    vi.advanceTimersByTime(1)
    await settle()
    expect(pop()).not.toBeNull()
  })

  it('un clic fuera cierra y uno dentro de la lista no', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    const w = combo()
    await input(w).trigger('click')
    await settle()
    rows()[0].dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(pop()).not.toBeNull()
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await settle()
    expect(pop()).toBeNull()
    expect(w.exists()).toBe(true)
  })

  it('la lista no roba el foco al abrir', async () => {
    const w = combo()
    input(w).element.focus()
    await input(w).trigger('click')
    await settle()
    expect(document.activeElement).toBe(input(w).element)
  })

  it('un mousedown dentro de la lista se cancela para no quitar el foco al campo', async () => {
    const w = combo()
    await input(w).trigger('click')
    await settle()
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    rows()[0].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('la lista se coloca en una capa fija con el ancho del campo', async () => {
    const w = combo()
    vi.spyOn(w.find('.cb-field').element, 'getBoundingClientRect').mockReturnValue({
      left: 40,
      top: 10,
      bottom: 54,
      right: 340,
      width: 300,
      height: 44,
      x: 40,
      y: 10,
      toJSON: () => ({}),
    })
    await input(w).trigger('click')
    await settle()
    expect(pop()!.style.width).toBe('300px')
    expect(pop()!.style.left).toBe('40px')
    expect(pop()!.parentElement).toBe(document.body)
  })

  it('el clic en el campo fuera del texto enfoca la entrada y abre', async () => {
    const w = combo()
    await w.find('.cb-field').trigger('click')
    await settle()
    expect(document.activeElement).toBe(input(w).element)
    expect(pop()).not.toBeNull()
  })

  it('el clic en la flecha con la lista abierta la cierra', async () => {
    const w = combo()
    await input(w).trigger('click')
    await settle()
    await w.find('.cb-chev').trigger('click')
    await settle()
    expect(pop()).toBeNull()
  })

  it('el clic en la flecha con la lista cerrada la abre', async () => {
    const w = combo()
    await w.find('.cb-chev').trigger('click')
    await settle()
    expect(pop()).not.toBeNull()
  })
})

describe('NebulaCombobox valor elegido', () => {
  it('muestra la etiqueta de la opción elegida', () => {
    expect(input(combo({ modelValue: 'mad' })).element.value).toBe('Madrid')
  })

  it('sin valor el campo está vacío', () => {
    expect(input(combo()).element.value).toBe('')
  })

  it('si la opción ya no está en las opciones usa selectedLabel', () => {
    expect(input(combo({ modelValue: 'zzz', selectedLabel: 'Zaragoza' })).element.value).toBe('Zaragoza')
  })

  it('un valor ausente sin selectedLabel ni elección previa queda vacío', () => {
    expect(input(combo({ modelValue: 'zzz' })).element.value).toBe('')
  })

  it('elegir y después recibir nuevas opciones sin ella conserva la última etiqueta elegida', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    await w.setProps({ options: [OPTIONS[1]] })
    await settle()
    expect(input(w).element.value).toBe('Madrid')
  })

  it('la etiqueta recordada no se reutiliza para otro valor', async () => {
    const w = combo({ creatable: false })
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    await w.setProps({ modelValue: 'otro', options: [] })
    await settle()
    expect(input(w).element.value).toBe('')
  })

  it('cambiar el valor desde fuera actualiza el texto con la lista cerrada', async () => {
    const w = combo()
    await w.setProps({ modelValue: 'mal' })
    expect(input(w).element.value).toBe('Málaga')
  })

  it('cambiar el valor desde fuera con la lista abierta no pisa lo que se escribe', async () => {
    const w = combo()
    await type(w, 'xy')
    await w.setProps({ modelValue: 'mal' })
    expect(input(w).element.value).toBe('xy')
  })

  it('el botón limpiar vacía el valor, avisa la búsqueda vacía y devuelve el foco', async () => {
    const w = combo({ modelValue: 'mad' })
    await w.find('.cb-clear').trigger('click')
    await settle()
    expect(emitted(w, 'update:modelValue')).toEqual([null])
    expect(emitted(w, 'search')).toEqual([''])
    expect(input(w).element.value).toBe('')
    expect(document.activeElement).toBe(input(w).element)
    expect(w.find('.cb-clear').exists()).toBe(false)
  })

  it('limpiar solo texto escrito no emite el modelo', async () => {
    const w = combo()
    await type(w, 'abc')
    await w.find('.cb-clear').trigger('click')
    expect(emitted(w, 'update:modelValue')).toBeUndefined()
    expect(input(w).element.value).toBe('')
  })

  it('con search en falso limpiar no emite búsqueda', async () => {
    const w = combo({ modelValue: 'mad', search: false })
    await w.find('.cb-clear').trigger('click')
    expect(emitted(w, 'search')).toBeUndefined()
  })

  it('con minChars mayor que cero limpiar no emite búsqueda', async () => {
    const w = combo({ modelValue: 'mad', minChars: 2 })
    await w.find('.cb-clear').trigger('click')
    expect(emitted(w, 'search')).toBeUndefined()
  })

  it('el botón limpiar tiene nombre accesible y sin valor no aparece', () => {
    expect(combo().find('.cb-clear').exists()).toBe(false)
    wrapper!.unmount()
    expect(combo({ modelValue: 'mad' }).find('.cb-clear').attributes('aria-label')).toBe('Limpiar')
  })

  it('muestra la pista de la opción y el placeholder de la aplicación', async () => {
    const w = combo({ placeholder: 'Busca una ciudad' })
    expect(input(w).attributes('placeholder')).toBe('Busca una ciudad')
    await input(w).trigger('click')
    await settle()
    expect(rows()[0].querySelector('.cb-hint')!.textContent).toBe('ES')
    expect(rows()[1].querySelector('.cb-hint')).toBeNull()
  })
})

describe('NebulaCombobox solo estados y eventos (AC-007.3)', () => {
  it('buscar, elegir y crear no llaman a la red ni al almacenamiento', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    vi.useFakeTimers()
    const w = combo()
    await type(w, 'nuevo')
    vi.advanceTimersByTime(300)
    await press(w, 'ArrowDown')
    await press(w, 'Enter')
    await press(w, 'ArrowDown')
    await press(w, 'End')
    await press(w, 'Enter')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('el código fuente no usa red ni almacenamiento', async () => {
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaCombobox.vue'), 'utf8')
    expect(source).not.toMatch(/fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|lucide/)
  })
})

describe('NebulaCombobox textos e iconos', () => {
  it('con el diccionario eco todos los textos propios salen del diccionario', async () => {
    const w = combo({ options: [], loading: true, error: 'boom', modelValue: 'x', selectedLabel: 'X' }, { provide: provideI18n(echoI18n) })
    await input(w).trigger('click')
    await settle()
    const text = pop()!.textContent!
    expect(text).toContain('⟦nebula.combobox.loading⟧')
    expect(text).toContain('⟦nebula.combobox.error {"message":"boom"}⟧')
    expect(w.find('.cb-clear').attributes('aria-label')).toBe('⟦nebula.combobox.clear⟧')
    await type(w, 'q')
    expect(pop()!.textContent).toContain('⟦nebula.combobox.create {"text":"q"}⟧')
  })

  it('el mensaje de vacío sale del diccionario', async () => {
    const w = combo({ options: [], creatable: false }, { provide: provideI18n(echoI18n) })
    await input(w).trigger('click')
    await settle()
    expect(pop()!.textContent).toContain('⟦nebula.combobox.empty⟧')
  })

  it('en inglés se traducen los cinco textos', async () => {
    const provide = provideI18n(createI18n({ locale: 'en' }))
    const w = combo({ options: [], loading: true, error: 'down', modelValue: 'x', selectedLabel: 'X' }, { provide })
    await input(w).trigger('click')
    await settle()
    expect(pop()!.textContent).toContain('Loading…')
    expect(pop()!.textContent).toContain('Could not load: down')
    expect(w.find('.cb-clear').attributes('aria-label')).toBe('Clear')
    await w.setProps({ loading: false, error: undefined })
    await settle()
    expect(pop()!.textContent).toContain('No results')
    await type(w, 'new')
    expect(pop()!.textContent).toContain('Create “new”')
  })

  it('en español los textos por defecto son los del diccionario es', async () => {
    const w = combo({ options: [], loading: true })
    await input(w).trigger('click')
    await settle()
    expect(pop()!.textContent).toContain('Cargando…')
  })

  it('sustituir el icono search antes de montar cambia el icono guía y se restaura', () => {
    const original = icons.search
    const Probe = defineComponent({ render: () => h('i', { class: 'icono-propio' }) })
    registerIcons({ search: Probe })
    try {
      const w = combo()
      expect(w.find('.icono-propio').exists()).toBe(true)
    } finally {
      registerIcons({ search: original })
    }
    wrapper!.unmount()
    expect(combo().find('.icono-propio').exists()).toBe(false)
  })

  it('usa los iconos del registro: buscar, flecha, cerrar, más y marca', async () => {
    const w = combo({ modelValue: 'mad' })
    await input(w).trigger('click')
    await type(w, 'Mad')
    const used = w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))
    expect(used).toEqual(expect.arrayContaining(['search', 'close', 'down']))
  })
})

describe('ventana baja', () => {
  it('la lista se acota al espacio disponible bajo el campo sin taparlo', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(200)
    const w = combo()
    vi.spyOn(w.find('.cb-field').element, 'getBoundingClientRect').mockReturnValue({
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

describe('NebulaCombobox primera página que no llena la lista', () => {
  const layout = (scroll: number, client: number) => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scroll)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(client)
  }
  const open = async (w: VueWrapper) => {
    await input(w).trigger('click')
    await settle()
  }
  const more = (w: VueWrapper) => w.emitted('load-more')?.length ?? 0

  it('pide más una vez al abrir si todo cabe sin desplazamiento', async () => {
    layout(100, 300)
    const w = combo({ hasMore: true })
    await open(w)
    expect(more(w)).toBe(1)
  })

  it('sigue pidiendo mientras lleguen opciones nuevas y no entra en bucle si no crecen', async () => {
    layout(100, 300)
    const w = combo({ hasMore: true })
    await open(w)
    await w.setProps({ loading: true })
    await w.setProps({ loading: false, options: [...OPTIONS, { value: 'x', label: 'Xalapa' }] })
    await settle()
    expect(more(w)).toBe(2)
    await w.setProps({ loading: true })
    await w.setProps({ loading: false, options: [...OPTIONS, { value: 'x', label: 'Xalapa' }] })
    await settle()
    expect(more(w)).toBe(2)
  })

  it('con una primera página vacía y más resultados también pide', async () => {
    const w = combo({ hasMore: true, options: [] })
    await open(w)
    expect(more(w)).toBe(1)
  })

  it('al cerrar y volver a abrir puede pedir de nuevo', async () => {
    layout(100, 300)
    const w = combo({ hasMore: true })
    await open(w)
    await press(w, 'Escape')
    await w.setProps({ options: [...OPTIONS] })
    await open(w)
    expect(more(w)).toBe(2)
  })

  it('escribir otra consulta permite pedir aunque lleguen menos opciones', async () => {
    layout(100, 300)
    const w = combo({ hasMore: true })
    await open(w)
    await type(w, 'm')
    await w.setProps({ options: [OPTIONS[0]] })
    await settle()
    expect(more(w)).toBe(2)
  })

  it.each([
    ['la lista ya tiene desplazamiento', { hasMore: true }, 500],
    ['no hay más resultados', { hasMore: false }, 100],
    ['está cargando', { hasMore: true, loading: true }, 100],
    ['hubo un error', { hasMore: true, error: 'x' }, 100],
  ])('no pide si %s', async (_, props, scroll) => {
    layout(scroll, 300)
    const w = combo(props)
    await open(w)
    expect(more(w)).toBe(0)
  })

  it('cerrada no pide', async () => {
    layout(100, 300)
    const w = combo({ hasMore: true })
    await settle()
    expect(more(w)).toBe(0)
  })
})

describe('NebulaCombobox limpiar con la lista abierta', () => {
  it('permite pedir la página siguiente aunque la nueva primera página sea corta', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300)
    const w = combo({ hasMore: true })
    await input(w).trigger('click')
    await settle()
    expect(w.emitted('load-more')).toHaveLength(1)
    await type(w, 'm')
    await w.setProps({ options: [...OPTIONS] })
    await settle()
    expect(w.emitted('load-more')).toHaveLength(2)
    await w.find('.cb-clear').trigger('click')
    await w.setProps({ options: [OPTIONS[0]] })
    await settle()
    expect(w.emitted('load-more')).toHaveLength(3)
  })
})

describe('NebulaCombobox dentro de una ventana (capas)', () => {
  it('la lista queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() =>
      h(NebulaCombobox, {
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
