import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NAvatar from '../src/components/NAvatar.vue'
import NAvatarStack from '../src/components/NAvatarStack.vue'
import NBadge from '../src/components/NBadge.vue'
import NCard from '../src/components/NCard.vue'
import NCheckbox from '../src/components/NCheckbox.vue'
import NSkeleton from '../src/components/NSkeleton.vue'
import NField from '../src/components/NField.vue'
import NIcon from '../src/components/NIcon.vue'
import NLoader from '../src/components/NLoader.vue'
import NSegmented from '../src/components/NSegmented.vue'
import NSwitch from '../src/components/NSwitch.vue'

enableAutoUnmount(afterEach)

describe('NAvatarStack', () => {
  const PEOPLE = [{ name: 'Ana Ruiz', hue: 10 }, { name: 'Beto Díaz' }, { name: 'Ceci Paz' }, { name: 'Dani Sol' }, { name: 'Eva Luna' }]

  it('muestra como máximo tres avatares y el resto como «+n» del mismo tamaño', () => {
    const w = mount(NAvatarStack, { props: { people: PEOPLE } })
    const avatars = w.findAllComponents(NAvatar)
    expect(avatars).toHaveLength(3)
    expect(avatars[0].props()).toMatchObject({ name: 'Ana Ruiz', hue: 10, size: 30 })
    expect(w.find('.more').text()).toBe('+2')
    expect(w.find('.more').attributes('style')).toContain('--s: 30px')
  })

  it('con un máximo propio o pocas personas no muestra «+n»', () => {
    const w = mount(NAvatarStack, { props: { people: PEOPLE, max: 5, size: 20 } })
    expect(w.findAllComponents(NAvatar)).toHaveLength(5)
    expect(w.findAllComponents(NAvatar)[0].props('size')).toBe(20)
    expect(w.find('.more').exists()).toBe(false)
    expect(
      mount(NAvatarStack, { props: { people: PEOPLE.slice(0, 3) } })
        .find('.more')
        .exists(),
    ).toBe(false)
  })
})

describe('NBadge', () => {
  it.each([
    ['success', 'success'],
    ['info', 'info'],
    ['warning', 'warning'],
    ['error', 'error'],
    ['neutral', 'clock'],
  ])('tono %s usa el icono %s, texto y clase', (tone, icon) => {
    const w = mount(NBadge, { props: { tone }, slots: { default: 'Estado' } })
    expect(w.classes()).toEqual(expect.arrayContaining([`t-${tone}`, 's-md']))
    expect(w.findComponent(NIcon).props()).toMatchObject({ name: icon, size: 15, stroke: 2.5, filled: true })
    expect(w.text()).toBe('Estado')
  })

  it('por defecto es neutral y mediano; pequeño reduce el icono; el icono propio prevalece', () => {
    expect(mount(NBadge).classes()).toEqual(expect.arrayContaining(['t-neutral', 's-md']))
    const small = mount(NBadge, { props: { size: 'sm', icon: 'star' } })
    expect(small.findComponent(NIcon).props()).toMatchObject({ name: 'star', size: 13 })
  })
})

describe('NCard', () => {
  it('por defecto es tarjeta con padding y una columna, sin cabecera', () => {
    const w = mount(NCard, { slots: { default: 'cuerpo' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['group', 'card', 'padded']))
    expect(w.classes()).not.toContain('flush')
    expect(w.attributes('style')).toContain('--cols: 1')
    expect(w.find('.g-head').exists()).toBe(false)
    expect(w.find('.g-body').text()).toBe('cuerpo')
  })

  it('con título, herramientas, variante simple, sin padding, flush y tres columnas', () => {
    const w = mount(NCard, { props: { title: 'Resumen', variant: 'simple', padded: false, flush: true, columns: 3 }, slots: { head: '<button>x</button>' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['simple', 'flush']))
    expect(w.classes()).not.toContain('padded')
    expect(w.attributes('style')).toContain('--cols: 3')
    expect(w.find('h3').text()).toBe('Resumen')
    expect(w.find('.g-tools button').exists()).toBe(true)
  })

  it('solo con herramientas muestra la cabecera sin título', () => {
    const w = mount(NCard, { slots: { head: '<i>t</i>' } })
    expect(w.find('.g-head').exists()).toBe(true)
    expect(w.find('h3').exists()).toBe(false)
  })
})

describe('NSegmented', () => {
  const OPTIONS = [
    { value: 'a', label: 'Lista', icon: 'rows' as const, textLabel: 'Lista' },
    { value: 'b', label: 'Tablero' },
  ]

  it('es un grupo de radios con nombre y marca el elegido', () => {
    const w = mount(NSegmented, { props: { modelValue: 'a', options: OPTIONS, label: 'Vista' } })
    expect(w.attributes('role')).toBe('radiogroup')
    expect(w.attributes('aria-label')).toBe('Vista')
    const radios = w.findAll('[role=radio]')
    expect(radios.map((radio) => radio.attributes('aria-checked'))).toEqual(['true', 'false'])
    expect(radios.map((radio) => radio.classes().includes('on'))).toEqual([true, false])
    expect(radios.map((radio) => radio.attributes('aria-label'))).toEqual(['Lista', 'Tablero'])
    expect(w.findComponent(NIcon).props()).toMatchObject({ name: 'rows', filled: true })
    expect(radios[0].find('span').text()).toBe('Lista')
    expect(radios[1].find('span').exists()).toBe(false)
  })

  it('el clic emite el valor de la opción', async () => {
    const w = mount(NSegmented, { props: { modelValue: 'a', options: OPTIONS, label: 'Vista' } })
    await w.findAll('[role=radio]')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['b']])
  })

  it('una opción no elegida con icono no lo rellena', () => {
    const w = mount(NSegmented, { props: { modelValue: 'b', options: OPTIONS, label: 'Vista' } })
    expect(w.findComponent(NIcon).props('filled')).toBe(false)
  })
})

describe('NSwitch', () => {
  it('es un interruptor con nombre que alterna su valor', async () => {
    const w = mount(NSwitch, { props: { modelValue: false, label: 'Avisos' } })
    expect(w.attributes()).toMatchObject({ role: 'switch', 'aria-checked': 'false', 'aria-label': 'Avisos' })
    expect(w.classes()).not.toContain('on')
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    const on = mount(NSwitch, { props: { modelValue: true, label: 'Avisos' } })
    expect(on.classes()).toContain('on')
    await on.trigger('click')
    expect(on.emitted('update:modelValue')).toEqual([[false]])
  })

  it('deshabilitado no emite', async () => {
    const w = mount(NSwitch, { props: { modelValue: false, label: 'Avisos', disabled: true } })
    expect(w.attributes('disabled')).toBeDefined()
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('NLoader', () => {
  it('cargando usa su etiqueta y el tamaño por defecto', () => {
    const w = mount(NLoader)
    expect(w.attributes()).toMatchObject({ width: '48', height: '48', role: 'img', 'aria-label': 'Cargando' })
    expect(w.classes()).toContain('m-loading')
    expect(mount(NLoader, { props: { label: 'Loading', size: 20 } }).attributes()).toMatchObject({ 'aria-label': 'Loading', width: '20' })
  })

  it('en modo estático o hover se nombra como la marca', () => {
    expect(mount(NLoader, { props: { mode: 'static' } }).attributes('aria-label')).toBe('Nébula')
    expect(mount(NLoader, { props: { mode: 'hover' } }).classes()).toContain('m-hover')
  })
})

describe('NField', () => {
  it('etiqueta el campo, marca obligatorio y emite al escribir', async () => {
    const w = mount(NField, { props: { label: 'Nombre', required: true, modelValue: '' } })
    const input = w.find('input')
    expect(w.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(w.find('.req').exists()).toBe(true)
    expect(w.find('.sr-only').text()).toBe('(obligatorio)')
    expect(input.attributes('aria-describedby')).toBe(w.find('.n-field-note').attributes('id'))
    await input.setValue('Ana')
    expect(w.emitted('update:modelValue')).toEqual([['Ana']])
  })

  it('se hunde con foco o con contenido y avisa foco y salida', async () => {
    const w = mount(NField, { props: { modelValue: '' } })
    expect(w.classes()).not.toContain('sunk')
    await w.find('input').trigger('focus')
    expect(w.classes()).toEqual(expect.arrayContaining(['sunk', 'focus']))
    await w.find('input').trigger('blur')
    expect(w.classes()).not.toContain('sunk')
    expect(w.emitted('focus')).toHaveLength(1)
    expect(w.emitted('blur')).toHaveLength(1)
    await w.setProps({ modelValue: 0 })
    expect(w.classes()).toContain('sunk')
    expect(mount(NField, { attrs: { class: 'sunk focus' } }).classes()).toEqual(expect.arrayContaining(['sunk', 'focus']))
  })

  it('el error lleva clase, icono, alerta e inválido; prevalece sobre el éxito', () => {
    const w = mount(NField, { props: { error: 'Obligatorio', success: 'Bien' } })
    expect(w.classes()).toContain('is-error')
    expect(w.find('input').attributes('aria-invalid')).toBe('true')
    expect(w.find('.n-field-note').attributes('role')).toBe('alert')
    expect(w.find('.n-field-note').classes()).toContain('is-error')
    expect(w.find('.n-field-note').text()).toContain('Obligatorio')
    expect(w.findAllComponents(NIcon).map((icon) => icon.props('name'))).toEqual(expect.arrayContaining(['error', 'warning']))
  })

  it('el éxito lleva su icono y mensaje como estado, sin alerta', () => {
    const w = mount(NField, { props: { success: 'Disponible' } })
    expect(w.classes()).toContain('is-success')
    expect(w.find('.n-field-note').attributes('role')).toBe('status')
    expect(w.find('.n-field-note').classes()).toContain('is-success')
    expect(w.findAllComponents(NIcon).map((icon) => icon.props('name'))).toContain('success')
    expect(w.find('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('sin estado muestra la ayuda y ningún icono de estado', () => {
    const w = mount(NField, { props: { hint: 'Como en el RFC' } })
    expect(w.find('.n-field-note').text()).toContain('Como en el RFC')
    expect(w.find('.n-field-note').classes()).not.toContain('is-error')
    expect(w.find('.n-field-note').classes()).not.toContain('is-success')
    expect(w.find('.state-ic').exists()).toBe(false)
  })

  it('área de texto con filas, icono, sufijo, monoespaciado, límites y deshabilitado', async () => {
    const area = mount(NField, { props: { type: 'textarea', rows: 6, modelValue: 'x', error: 'mal' } })
    const off = mount(NField, { props: { type: 'textarea', disabled: true } })
    expect(off.classes()).toContain('disabled')
    expect(off.find('textarea').attributes('disabled')).toBeDefined()
    const textarea = area.find('textarea')
    expect(area.classes()).toContain('ta')
    expect(textarea.attributes('rows')).toBe('6')
    expect(textarea.attributes('aria-invalid')).toBe('true')
    await textarea.setValue('nuevo')
    await textarea.trigger('focus')
    await textarea.trigger('blur')
    expect(area.emitted('update:modelValue')).toEqual([['nuevo']])
    expect(area.emitted('focus')).toHaveLength(1)
    expect(area.emitted('blur')).toHaveLength(1)
    const plain = mount(NField, { props: { type: 'number', icon: 'search', suffix: 'kg', mono: true, min: 1, max: 9, placeholder: 'Peso' } })
    const input = plain.find('input')
    expect(input.attributes()).toMatchObject({ type: 'number', min: '1', max: '9', placeholder: 'Peso' })
    expect(input.classes()).toContain('mono')
    expect(plain.find('.suffix').text()).toBe('kg')
    expect(plain.findComponent(NIcon).props('name')).toBe('search')
    expect(mount(NField).find('textarea').exists()).toBe(false)
    expect(
      mount(NField, { props: { type: 'textarea' } })
        .find('textarea')
        .attributes('rows'),
    ).toBe('4')
  })
})

describe('NSkeleton', () => {
  it('es decorativo y aplica ancho, alto y radio', () => {
    const w = mount(NSkeleton, { props: { w: '40px', h: '8px', r: '2px' } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.attributes('style')).toContain('40px')
    expect(w.attributes('style')).toContain('8px')
    expect(w.attributes('style')).toContain('2px')
  })
})

describe('NCheckbox', () => {
  it.each([
    [{ modelValue: false }, 'false', true],
    [{ modelValue: true }, 'true', false],
    [{ modelValue: false, indeterminate: true }, 'mixed', true],
  ])('con %j expone aria-checked %s y al pulsar pide %s', async (props, checked, next) => {
    const w = mount(NCheckbox, { props: { label: 'Elegir', ...props } })
    expect(w.attributes('aria-checked')).toBe(checked)
    expect(w.attributes('aria-label')).toBe('Elegir')
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[next]])
  })
})
