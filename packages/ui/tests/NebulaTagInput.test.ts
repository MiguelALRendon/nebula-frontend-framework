import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaTagInput from '../src/components/NebulaTagInput.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function tags(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaTagInput, {
    props: {
      label: 'Etiquetas',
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
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const rejections = (w: VueWrapper) => w.emitted('invalid')?.map((args) => args[0])
const shown = (w: VueWrapper) => w.findAll('.tag-chip-text').map((tag) => tag.text())
const key = async (w: VueWrapper, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init })
  input(w).element.dispatchEvent(event)
  await nextTick()
  await nextTick()
  return event
}
const type = async (w: VueWrapper, text: string) => {
  await input(w).setValue(text)
  return key(w, 'Enter')
}
const paste = async (w: VueWrapper, text: string) => {
  const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  input(w).element.dispatchEvent(event)
  await nextTick()
  return event
}
const message = (w: VueWrapper) => w.find('.tg-note.is-error')

describe('NebulaTagInput validación por reglas', () => {
  it('Enter con texto vacío o de espacios no hace nada', async () => {
    const w = tags()
    const event = await type(w, '   ')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toBeUndefined()
    expect(rejections(w)).toBeUndefined()
    expect(message(w).exists()).toBe(false)
  })

  it('una etiqueta más larga que maxLength se rechaza con too-long y conserva el texto', async () => {
    const w = tags({ maxLength: 3 })
    await type(w, 'abcd')
    expect(rejections(w)).toEqual([{ tag: 'abcd', reason: 'too-long' }])
    expect(models(w)).toBeUndefined()
    expect(message(w).text()).toBe('La etiqueta supera 3 caracteres.')
    expect((input(w).element as HTMLInputElement).value).toBe('abcd')
  })

  it('maxLength cuenta grafemas: emojis compuestos y letras con acento combinado cuentan uno', async () => {
    const w = tags({ maxLength: 3 })
    await type(w, '👨‍👩‍👧e\u0301🇲🇽')
    expect(models(w)).toEqual([['👨‍👩‍👧e\u0301🇲🇽']])
    await type(w, '👍🏽👍🏽👍🏽👍🏽')
    expect(rejections(w)).toEqual([{ tag: '👍🏽👍🏽👍🏽👍🏽', reason: 'too-long' }])
  })

  it('una etiqueta de exactamente maxLength se acepta', async () => {
    const w = tags({ maxLength: 3 })
    await type(w, 'abc')
    expect(models(w)).toEqual([['abc']])
  })

  it('una duplicada se rechaza con duplicate', async () => {
    const w = tags({ modelValue: ['uno'] })
    await type(w, 'uno')
    expect(rejections(w)).toEqual([{ tag: 'uno', reason: 'duplicate' }])
    expect(message(w).text()).toBe('La etiqueta ya existe.')
  })

  it('con allowDuplicates la repetida se acepta', async () => {
    const w = tags({ modelValue: ['uno'], allowDuplicates: true })
    await type(w, 'uno')
    expect(models(w)).toEqual([['uno', 'uno']])
  })

  it('con max alcanzado se rechaza con max', async () => {
    const w = tags({ modelValue: ['a', 'b'], max: 2 })
    await type(w, 'c')
    expect(rejections(w)).toEqual([{ tag: 'c', reason: 'max' }])
    expect(message(w).text()).toBe('Máximo de 2 etiquetas.')
  })

  it('la regla de longitud va antes que la de duplicada', async () => {
    const w = tags({ modelValue: ['abcd'], maxLength: 3 })
    await type(w, 'abcd')
    expect(rejections(w)).toEqual([{ tag: 'abcd', reason: 'too-long' }])
  })

  it('la duplicada va antes que el máximo', async () => {
    const w = tags({ modelValue: ['a'], max: 1 })
    await type(w, 'a')
    expect(rejections(w)).toEqual([{ tag: 'a', reason: 'duplicate' }])
  })

  it('el máximo va antes que la validación de la aplicación', async () => {
    const calls: string[] = []
    const w = tags({ modelValue: ['a'], max: 1, validate: (tag: string) => (calls.push(tag), 'propio') })
    await type(w, 'b')
    expect(rejections(w)).toEqual([{ tag: 'b', reason: 'max' }])
    expect(calls).toEqual([])
  })

  it('el motivo propio de validate se muestra tal cual si no es clave', async () => {
    const w = tags({ validate: (tag: string) => (tag.includes('@') ? 'Sin arrobas' : null) })
    await type(w, 'a@b')
    expect(rejections(w)).toEqual([{ tag: 'a@b', reason: 'Sin arrobas' }])
    expect(message(w).text()).toBe('Sin arrobas')
    await type(w, 'ab')
    expect(models(w)).toEqual([['ab']])
  })

  it('un motivo propio que es clave del diccionario se traduce', async () => {
    const w = tags({ validate: () => 'nebula.tagInput.duplicate' })
    await type(w, 'x')
    expect(message(w).text()).toBe('La etiqueta ya existe.')
  })

  it('el mensaje es estado con tono, icono y texto, y describe el campo', async () => {
    const w = tags({ modelValue: ['uno'] })
    await type(w, 'uno')
    const note = message(w)
    expect(note.attributes('role')).toBe('status')
    expect(note.attributes('aria-live')).toBe('polite')
    expect(note.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(input(w).attributes('aria-describedby')).toBe(note.attributes('id'))
    expect(input(w).attributes('aria-invalid')).toBe('true')
    expect(w.find('.tg').classes()).toContain('is-error')
  })

  it('escribir de nuevo borra el mensaje', async () => {
    const w = tags({ modelValue: ['uno'] })
    await type(w, 'uno')
    await input(w).setValue('dos')
    expect(message(w).exists()).toBe(false)
    expect(input(w).attributes('aria-invalid')).toBeUndefined()
  })

  it('Enter durante la composición de texto no agrega', async () => {
    const w = tags()
    await input(w).setValue('ñ')
    const event = await key(w, 'Enter', { isComposing: true })
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaTagInput pegado', () => {
  it('«a, b;\\nc,,a» agrega a, b, c en un solo cambio y rechaza la segunda a', async () => {
    const w = tags()
    const event = await paste(w, 'a, b;\nc,,a')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toEqual([['a', 'b', 'c']])
    expect(rejections(w)).toEqual([{ tag: 'a', reason: 'duplicate' }])
  })

  it('un separador al final no crea una etiqueta vacía', async () => {
    const w = tags()
    await paste(w, 'x,y,')
    expect(models(w)).toEqual([['x', 'y']])
    expect(rejections(w)).toBeUndefined()
  })

  it('200 etiquetas pegadas llegan en un solo cambio', async () => {
    const w = tags()
    await paste(w, Array.from({ length: 200 }, (_, index) => `t${index}`).join(','))
    expect(models(w)).toHaveLength(1)
    expect((models(w)![0] as string[]).length).toBe(200)
  })

  it('con max el pegado agrega hasta el límite y rechaza el resto', async () => {
    const w = tags({ modelValue: ['a'], max: 2 })
    await paste(w, 'b,c,d')
    expect(models(w)).toEqual([['a', 'b']])
    expect(rejections(w)).toEqual([
      { tag: 'c', reason: 'max' },
      { tag: 'd', reason: 'max' },
    ])
  })

  it('si todas son inválidas no emite el modelo', async () => {
    const w = tags({ modelValue: ['a'] })
    await paste(w, 'a;a')
    expect(models(w)).toBeUndefined()
    expect(message(w).text()).toBe('La etiqueta ya existe.')
  })

  it('un texto sin separadores se pega como texto normal', async () => {
    const w = tags()
    const event = await paste(w, 'solo')
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })

  it('separadores propios con caracteres especiales de expresión regular', async () => {
    const w = tags({ separators: ['|', '.'] })
    await paste(w, 'a|b.c')
    expect(models(w)).toEqual([['a', 'b', 'c']])
  })

  it('con separadores vacíos el pegado no se intercepta', async () => {
    const w = tags({ separators: ['', ''] })
    const event = await paste(w, 'a,b')
    expect(event.defaultPrevented).toBe(false)
  })

  it('un pegado sin datos de portapapeles no hace nada', async () => {
    const w = tags()
    const event = new Event('paste', { bubbles: true, cancelable: true })
    input(w).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })
})

describe('NebulaTagInput quitar', () => {
  it('Backspace en el campo vacío quita la última', async () => {
    const w = tags({ modelValue: ['a', 'b'] })
    const event = await key(w, 'Backspace')
    expect(event.defaultPrevented).toBe(true)
    expect(models(w)).toEqual([['a']])
  })

  it('Backspace con texto no quita etiquetas', async () => {
    const w = tags({ modelValue: ['a'] })
    await input(w).setValue('x')
    const event = await key(w, 'Backspace')
    expect(event.defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })

  it('Backspace sin etiquetas no emite', async () => {
    const w = tags()
    await key(w, 'Backspace')
    expect(models(w)).toBeUndefined()
  })

  it('Backspace borra también el mensaje de error', async () => {
    const w = tags({ modelValue: ['a'] })
    await type(w, 'a')
    await input(w).setValue('')
    await type(w, 'a')
    await input(w).setValue('')
    await key(w, 'Backspace')
    expect(message(w).exists()).toBe(false)
  })

  it('el botón quitar elimina esa etiqueta, tiene nombre y devuelve el foco', async () => {
    const w = tags({ modelValue: ['a', 'b', 'a'], allowDuplicates: true })
    const remove = w.findAll('.tag-chip-remove')[2]
    expect(remove.attributes('aria-label')).toBe('Quitar a')
    await remove.trigger('click')
    expect(models(w)).toEqual([['a', 'b']])
    expect(document.activeElement).toBe(input(w).element)
  })

  it('deshabilitado no quita ni escribe', async () => {
    const w = tags({ modelValue: ['a'], disabled: true })
    expect(input(w).attributes('disabled')).toBeDefined()
    expect(w.find('.tag-chip-remove').attributes('disabled')).toBeDefined()
    ;(w.vm as unknown as { $: { setupState: { remove: (index: number) => void } } }).$.setupState.remove(0)
    expect(models(w)).toBeUndefined()
  })

  it('otra tecla no hace nada', async () => {
    const w = tags({ modelValue: ['a'] })
    expect((await key(w, 'a')).defaultPrevented).toBe(false)
    expect(models(w)).toBeUndefined()
  })

  it('el clic en el campo enfoca la entrada', async () => {
    const w = tags()
    await w.find('.tg-field').trigger('click')
    expect(document.activeElement).toBe(input(w).element)
  })
})

describe('NebulaTagInput textos y presentación', () => {
  it('el contador «n/max» usa cifras tabulares y sin max no aparece', () => {
    const w = tags({ modelValue: ['a'], max: 5 })
    expect(w.find('.tg-count').text()).toBe('1/5')
    expect(w.find('.tg-count').classes()).toContain('n-num')
    wrapper!.unmount()
    expect(tags().find('.tg-count').exists()).toBe(false)
  })

  it('la ayuda describe el campo y el placeholder solo sin etiquetas', () => {
    const w = tags({ hint: 'Separa con comas', placeholder: 'Escribe' })
    expect(w.find('.tg-note').text()).toBe('Separa con comas')
    expect(input(w).attributes('aria-describedby')).toBe(w.find('.tg-note').attributes('id'))
    expect(input(w).attributes('placeholder')).toBe('Escribe')
    wrapper!.unmount()
    const filled = tags({ placeholder: 'Escribe', modelValue: ['a'] })
    expect(input(filled).attributes('placeholder')).toBeUndefined()
    expect(input(filled).attributes('aria-describedby')).toBeUndefined()
  })

  it('con el diccionario eco los textos propios salen del diccionario con sus parámetros', async () => {
    const w = tags({ modelValue: ['a'], max: 1, maxLength: 2 }, { provide: provideI18n(echoI18n) })
    expect(w.find('.tag-chip-remove').attributes('aria-label')).toBe('⟦nebula.tagInput.remove {"tag":"a"}⟧')
    expect(w.find('.tg-count').text()).toBe('⟦nebula.tagInput.count {"n":1,"max":1}⟧')
    await type(w, 'abc')
    expect(message(w).text()).toBe('⟦nebula.tagInput.too-long {"maxLength":2,"max":1}⟧')
  })

  it('sin max ni maxLength los parámetros valen cero', async () => {
    const w = tags({ modelValue: ['a'] }, { provide: provideI18n(echoI18n) })
    await type(w, 'a')
    expect(message(w).text()).toBe('⟦nebula.tagInput.duplicate {"maxLength":0,"max":0}⟧')
  })

  it('en inglés se traducen los textos y motivos', async () => {
    const provide = provideI18n(createI18n({ locale: 'en' }))
    const w = tags({ modelValue: ['a'], max: 2, maxLength: 3 }, { provide })
    expect(w.find('.tag-chip-remove').attributes('aria-label')).toBe('Remove a')
    expect(w.find('.tg-count').text()).toBe('1/2')
    await type(w, 'a')
    expect(message(w).text()).toBe('The tag already exists.')
    await type(w, 'abcd')
    expect(message(w).text()).toBe('The tag is longer than 3 characters.')
    await type(w, 'b')
    await input(w).setValue('c')
    await key(w, 'Enter')
    expect(message(w).text()).toBe('Maximum of 2 tags.')
  })

  it('las claves es y en de vacía existen aunque las vacías se descartan en silencio', () => {
    expect(createI18n({ locale: 'es' }).t('nebula.tagInput.empty')).toBe('La etiqueta está vacía.')
    expect(createI18n({ locale: 'en' }).t('nebula.tagInput.empty')).toBe('The tag is empty.')
  })

  it('no usa red, almacenamiento ni Lucide directo', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaTagInput.vue'), 'utf8')
    expect(source).not.toMatch(/fetch|XMLHttpRequest|localStorage|sessionStorage|lucide/)
  })
})

describe('NebulaTagInput camino feliz', () => {
  it('escribir «uno» con Enter crea la etiqueta y limpia el campo', async () => {
    const w = tags()
    await type(w, '  uno  ')
    expect(models(w)).toEqual([['uno']])
    expect(shown(w)).toEqual(['uno'])
    expect((input(w).element as HTMLInputElement).value).toBe('')
  })
})

describe('NebulaTagInput anuncios', () => {
  const live = (w: VueWrapper) => w.find('.tg-live')

  it('es una región viva atenta y vacía al montar', () => {
    const region = live(tags({ modelValue: ['a'] }))
    expect(region.attributes()).toMatchObject({ 'aria-live': 'polite', 'aria-atomic': 'true' })
    expect(region.classes()).toContain('sr-only')
    expect(region.text()).toBe('')
  })

  it('anuncia al agregar con Enter, al pegar, al quitar con Backspace y con el botón', async () => {
    const w = tags()
    await type(w, 'uno')
    expect(live(w).text()).toBe('Agregado: uno')
    await paste(w, 'dos,tres,uno')
    expect(live(w).text()).toBe('Agregado: dos, tres')
    await input(w).setValue('')
    await key(w, 'Backspace')
    expect(live(w).text()).toBe('Quitado: tres')
    await w.findAll('.tag-chip-remove')[0].trigger('click')
    expect(live(w).text()).toBe('Quitado: uno')
  })

  it('un rechazo no anuncia un alta', async () => {
    const w = tags({ modelValue: ['a'] })
    await type(w, 'a')
    expect(live(w).text()).toBe('')
  })

  it('en inglés', async () => {
    const w = tags({}, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await type(w, 'one')
    expect(live(w).text()).toBe('Added: one')
    await w.find('.tag-chip-remove').trigger('click')
    expect(live(w).text()).toBe('Removed: one')
  })
})

describe('NebulaTagInput duplicados sin distinguir mayúsculas', () => {
  const enter = async (current: string[], tag: string, props: Record<string, unknown> = {}) => {
    const wrapper = mount(NebulaTagInput, { props: { label: 'Etiquetas', modelValue: current, ...props } })
    const input = wrapper.find('input')
    await input.setValue(tag)
    await input.trigger('keydown', { key: 'Enter' })
    return wrapper
  }

  it.each([
    ['Hola', 'hola'],
    ['hola', 'HOLA'],
    ['Ñandú', 'ñANDÚ'],
    ['José', 'JOSÉ'],
  ])('con «%s», «%s» es duplicada', async (first, second) => {
    const wrapper = await enter([first], second)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('invalid')).toEqual([[{ tag: second, reason: 'duplicate' }]])
  })

  it.each([
    ['Jose', 'José'],
    ['ano', 'año'],
    ['Uno', 'Dos'],
  ])('con «%s», «%s» es distinta', async (first, second) => {
    const wrapper = await enter([first], second)
    expect(wrapper.emitted('update:modelValue')).toEqual([[[first, second]]])
  })

  it('con allowDuplicates admite la variante en mayúsculas tal como se escribió', async () => {
    const wrapper = await enter(['Hola'], 'HOLA', { allowDuplicates: true })
    expect(wrapper.emitted('update:modelValue')).toEqual([[['Hola', 'HOLA']]])
  })

  it('al pegar conserva la primera grafía de cada etiqueta', async () => {
    const wrapper = mount(NebulaTagInput, { props: { label: 'Etiquetas' } })
    await wrapper.find('input').trigger('paste', { clipboardData: { getData: () => 'Rojo, rojo, ROJO, verde' } })
    expect(wrapper.emitted('update:modelValue')).toEqual([[['Rojo', 'verde']]])
  })
})
