import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import { icons, registerIcons } from '../src/icons'
import NebulaCheckboxGroup from '../src/components/NebulaCheckboxGroup.vue'
import NebulaProvider from '../src/components/NebulaProvider.vue'
import { setLocale } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import type { NebulaCheckboxOption } from '../src/utils/choice'

let wrapper: VueWrapper | undefined
afterEach(() => {
  setLocale('es')
  wrapper?.unmount()
  wrapper = undefined
})

const OPTIONS: NebulaCheckboxOption[] = [
  { value: 'a', label: 'Uno' },
  { value: 'b', label: 'Dos' },
  { value: 'c', label: 'Tres' },
]

const group = (props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) => {
  wrapper = mount(NebulaCheckboxGroup, {
    props: {
      legend: 'Permisos',
      options: OPTIONS,
      modelValue: [] as (string | number)[],
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string[] }),
      ...props,
    },
    global,
  })
  return wrapper
}
const boxes = (w: VueWrapper) => w.findAll('[role=checkbox]')
const states = (w: VueWrapper) => boxes(w).map((box) => box.attributes('aria-checked'))

describe('NebulaCheckboxGroup adversarial', () => {
  it('con todas las opciones deshabilitadas la general queda deshabilitada y no marca nada', async () => {
    const w = group({ options: OPTIONS.map((option) => ({ ...option, disabled: true })) })
    const all = boxes(w)[0]
    expect(all.attributes('disabled')).toBeDefined()
    await all.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('una opción deshabilitada no se marca al hacer clic', async () => {
    const w = group({ options: [{ ...OPTIONS[0], disabled: true }, OPTIONS[1]] })
    await boxes(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('seleccionar todos no marca las deshabilitadas', async () => {
    const w = group({ options: [OPTIONS[0], { ...OPTIONS[1], disabled: true }, OPTIONS[2]] })
    await boxes(w)[0].trigger('click')
    expect(w.emitted('update:modelValue')![0]).toEqual([['a', 'c']])
  })

  it('el grupo deshabilitado bloquea todas las casillas y la general', () => {
    const w = group({ disabled: true })
    expect(boxes(w).every((box) => box.attributes('disabled') !== undefined)).toBe(true)
  })

  it('un grupo sin opciones muestra la general deshabilitada y 0 de 0', () => {
    const w = group({ options: [] })
    expect(boxes(w)).toHaveLength(1)
    expect(boxes(w)[0].attributes('disabled')).toBeDefined()
    expect(w.find('.cg-count').text()).toBe('0 de 0 seleccionados')
  })

  it('un valor inexistente en el modelo no se cuenta ni marca nada', () => {
    const w = group({ modelValue: ['zzz'] })
    expect(states(w)).toEqual(['false', 'false', 'false', 'false'])
    expect(w.find('.cg-count').text()).toBe('0 de 3 seleccionados')
  })

  it('quitar una opción conserva los valores ajenos del modelo', async () => {
    const w = group({ modelValue: ['a', 'zzz'] })
    await boxes(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')![0]).toEqual([['zzz']])
  })

  it('selectAll en falso no dibuja la casilla general', () => {
    const w = group({ selectAll: false })
    expect(boxes(w)).toHaveLength(3)
  })

  it('las opciones con el mismo valor cuentan una vez en el total', () => {
    const w = group({ options: [OPTIONS[0], { value: 'a', label: 'Repetida' }] })
    expect(w.find('.cg-count').text()).toBe('0 de 1 seleccionados')
  })

  it('el clic en el texto de una opción deshabilitada no la marca', async () => {
    const w = group({ options: [{ ...OPTIONS[0], disabled: true }] })
    await w.findAll('.cg-text')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('NebulaCheckboxGroup estado de la general', () => {
  it('0 marcadas queda vacía, 1 mixta, 3 marcada', async () => {
    const w = group()
    expect(states(w)[0]).toBe('false')
    await w.setProps({ modelValue: ['a'] })
    expect(states(w)[0]).toBe('mixed')
    await w.setProps({ modelValue: ['a', 'b', 'c'] })
    expect(states(w)[0]).toBe('true')
  })

  it('con la general marcada, un clic limpia las tres', async () => {
    const w = group({ modelValue: ['a', 'b', 'c'] })
    await boxes(w)[0].trigger('click')
    expect(w.emitted('update:modelValue')![0]).toEqual([[]])
  })

  it('con la general mixta, un clic marca las tres', async () => {
    const w = group({ modelValue: ['b'] })
    await boxes(w)[0].trigger('click')
    expect(w.emitted('update:modelValue')![0]).toEqual([['a', 'b', 'c']])
  })

  it('la general mixta muestra el icono de menos y la marcada el de visto', async () => {
    const w = group({ modelValue: ['a'] })
    expect(boxes(w)[0].find('.n-icon').exists()).toBe(true)
    await w.setProps({ modelValue: ['a', 'b', 'c'] })
    expect(boxes(w)[0].find('.tick').exists()).toBe(true)
  })
})

describe('NebulaCheckboxGroup estructura y textos', () => {
  it('declara la leyenda y es un conjunto de campos', () => {
    const w = group()
    expect(w.find('fieldset').exists()).toBe(true)
    expect(w.find('legend').text()).toBe('Permisos')
  })

  it('las etiquetas internas salen del diccionario', () => {
    const w = group({ modelValue: ['a'] }, { provide: provideI18n(echoI18n) })
    expect(boxes(w)[0].attributes('aria-label')).toBe('⟦nebula.checkboxgroup.selectAll⟧')
    expect(w.find('.cg-all .cg-text').text()).toBe('⟦nebula.checkboxgroup.selectAll⟧')
    expect(w.find('.cg-count').text()).toBe('⟦nebula.checkboxgroup.count {"n":1,"m":3}⟧')
  })

  it('en inglés muestra Select all y el contador en inglés', () => {
    const w = mount(NebulaProvider, {
      props: { locale: 'en' },
      slots: { default: () => h(NebulaCheckboxGroup, { legend: 'L', options: OPTIONS, modelValue: ['a'] }) },
    })
    wrapper = w
    expect(w.text()).toContain('Select all')
    expect(w.text()).toContain('1 of 3 selected')
  })

  it('el contador usa cifras tabulares y avisa con aria-live', () => {
    const w = group()
    expect(w.find('.cg-count').classes()).toContain('n-num')
    expect(w.find('.cg-count').attributes('aria-live')).toBe('polite')
  })

  it('cada casilla tiene el texto visible como etiqueta accesible', () => {
    const w = group()
    expect(
      boxes(w)
        .slice(1)
        .map((box) => box.attributes('aria-label')),
    ).toEqual(['Uno', 'Dos', 'Tres'])
  })

  it('renderiza igual sin extensiones de iconos registradas', () => {
    const before = Object.keys(icons)
    const w = group({ modelValue: ['a'] })
    expect(Object.keys(icons)).toEqual(before)
    expect(boxes(w)[0].find('svg').exists()).toBe(true)
    expect(boxes(w)[1].find('.tick').exists()).toBe(true)
  })

  it('un icono extra registrado no rompe el grupo', () => {
    registerIcons({ 'extra-prueba': icons.check })
    const w = group({ modelValue: ['a', 'b', 'c'] })
    expect(states(w)).toEqual(['true', 'true', 'true', 'true'])
  })
})

describe('NebulaCheckboxGroup camino feliz', () => {
  it('marcar una opción agrega su valor y el contador avanza', async () => {
    const w = group()
    await boxes(w)[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[['b']]])
    expect(w.find('.cg-count').text()).toBe('1 de 3 seleccionados')
  })

  it('el clic en el texto de una opción la marca', async () => {
    const w = group()
    await w.findAll('.cg-text')[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[['b']]])
  })
})
