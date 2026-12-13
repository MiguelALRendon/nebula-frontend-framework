import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import NButton from '../src/components/NButton.vue'
import NIcon from '../src/components/NIcon.vue'
import NLoader from '../src/components/NLoader.vue'

type Props = InstanceType<typeof NButton>['$props']
const render = (props: Props = {}, slot?: string, attrs: Record<string, unknown> = {}) =>
  mount(NButton, { props, attrs, slots: slot === undefined ? {} : { default: slot } })

describe('NButton clics bloqueados', () => {
  it.each([
    ['deshabilitado', { disabled: true }],
    ['cargando', { loading: true }],
    ['cargando y deshabilitado', { loading: true, disabled: true }],
  ] as [string, Props][])('%s no emite click', async (_estado, props) => {
    const onClick = vi.fn()
    const wrapper = render(props, 'Guardar', { onClick })
    await wrapper.trigger('click')
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.element.hasAttribute('disabled')).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('habilitado emite el click una vez', async () => {
    const onClick = vi.fn()
    const wrapper = render({}, 'Guardar', { onClick })
    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('NButton cargando', () => {
  it('queda ocupado y reemplaza el icono por el cargador', () => {
    const wrapper = render({ loading: true, icon: 'plus' }, 'Enviar')
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.classes()).toContain('loading')
    expect(wrapper.findComponent(NLoader).exists()).toBe(true)
    expect(wrapper.findComponent(NIcon).exists()).toBe(false)
  })

  it.each([
    ['sm', 22],
    ['md', 25],
    ['lg', 28],
  ] as const)('solo-icono tamano %s dibuja el cargador de %i px', (size, loader) => {
    expect(render({ loading: true, icon: 'plus', size, label: 'Agregar' }).findComponent(NLoader).props('size')).toBe(loader)
  })

  it.each(['sm', 'md', 'lg'] as const)('con texto tamano %s dibuja el cargador de 24 px', (size) => {
    expect(render({ loading: true, icon: 'plus', size }, 'Enviar').findComponent(NLoader).props('size')).toBe(24)
  })

  it('sin cargar no declara aria-busy ni cargador ni clase loading', () => {
    const wrapper = render({ icon: 'plus' }, 'Enviar')
    expect(wrapper.attributes('aria-busy')).toBeUndefined()
    expect(wrapper.findComponent(NLoader).exists()).toBe(false)
    expect(wrapper.classes()).not.toContain('loading')
  })

  it('cargando sin icono ni texto sigue mostrando el cargador', () => {
    expect(render({ loading: true }).findComponent(NLoader).exists()).toBe(true)
  })
})

describe('NButton accesibilidad del solo-icono', () => {
  it('con solo icono y etiqueta expone aria-label', () => {
    expect(render({ icon: 'plus', label: 'Agregar' }).attributes('aria-label')).toBe('Agregar')
  })

  it('con solo icono y sin etiqueta no inventa aria-label', () => {
    expect(render({ icon: 'plus' }).attributes('aria-label')).toBeUndefined()
  })

  it('con texto ignora la etiqueta aunque se pase', () => {
    expect(render({ icon: 'plus', label: 'Agregar' }, 'Guardar').attributes('aria-label')).toBeUndefined()
  })

  it('solo con etiqueta y sin icono ni texto no declara aria-label', () => {
    expect(render({ label: 'Agregar' }).attributes('aria-label')).toBeUndefined()
  })
})

describe('NButton geometria', () => {
  it('solo icono es circular y no dibuja el texto', () => {
    const wrapper = render({ icon: 'plus', label: 'Agregar' })
    expect(wrapper.classes()).toContain('round')
    expect(wrapper.find('.btn-label').exists()).toBe(false)
  })

  it('con icono y texto es capsula y dibuja el texto', () => {
    const wrapper = render({ icon: 'plus' }, 'Guardar')
    expect(wrapper.classes()).not.toContain('round')
    expect(wrapper.find('.btn-label').text()).toBe('Guardar')
  })

  it('con texto y sin icono es capsula', () => {
    const wrapper = render({}, 'Guardar')
    expect(wrapper.classes()).not.toContain('round')
    expect(wrapper.findComponent(NIcon).exists()).toBe(false)
  })

  it('sin icono ni texto no es circular', () => {
    expect(render().classes()).not.toContain('round')
  })

  it.each([
    ['sm', 16],
    ['md', 19],
    ['lg', 22],
  ] as const)('tamano %s aplica su clase y dibuja el icono de %i px', (size, icon) => {
    const wrapper = render({ icon: 'plus', size }, 'Guardar')
    expect(wrapper.classes()).toContain(`s-${size}`)
    expect(wrapper.findComponent(NIcon).props('size')).toBe(icon)
  })

  it('el icono recibe su nombre y el relleno pedido', () => {
    const icon = render({ icon: 'star', iconFilled: true }, 'Guardar').findComponent(NIcon)
    expect([icon.props('name'), icon.props('filled')]).toEqual(['star', true])
  })

  it('el icono no se rellena por defecto', () => {
    expect(render({ icon: 'star' }, 'Guardar').findComponent(NIcon).props('filled')).toBeFalsy()
  })
})

describe('NButton variantes y estados', () => {
  it('bordered aplica su clase y no la de filled', () => {
    const wrapper = render({ variant: 'bordered' }, 'Guardar')
    expect(wrapper.classes()).toContain('v-bordered')
    expect(wrapper.classes()).not.toContain('v-filled')
  })

  it('danger agrega su clase y por defecto no existe', () => {
    expect(render({ danger: true }, 'Borrar').classes()).toContain('danger')
    expect(render({}, 'Borrar').classes()).not.toContain('danger')
  })

  it.each(['f-hover', 'f-pressed', 'f-focus'])('la clase %s de una muestra llega al botón sin perder las suyas', (state) => {
    const classes = mount(NButton, { attrs: { class: state }, slots: { default: 'Guardar' } }).classes()
    expect(classes).toEqual(expect.arrayContaining(['btn', 'v-filled', state]))
    expect(classes.filter((name) => name.startsWith('f-'))).toEqual([state])
  })

  it('sin clase de muestra no fuerza ningun estado', () => {
    expect(
      render({}, 'Guardar')
        .classes()
        .filter((name) => name.startsWith('f-')),
    ).toEqual([])
  })

  it('type submit llega al elemento', () => {
    expect(render({ type: 'submit' }, 'Enviar').attributes('type')).toBe('submit')
  })

  it('por defecto es filled, md y type button', () => {
    const wrapper = render({}, 'Guardar')
    expect([wrapper.classes().includes('v-filled'), wrapper.classes().includes('s-md'), wrapper.attributes('type')]).toEqual([true, true, 'button'])
  })

  it('habilitado no esta deshabilitado', () => {
    expect(render({}, 'Guardar').element.hasAttribute('disabled')).toBe(false)
  })
})

describe('NButton textos e iconos del registro', () => {
  it('el nombre del cargador sale del diccionario en español e inglés', async () => {
    const { createI18n, NEBULA_I18N } = await import('../src/utils/i18n')
    expect(render({ loading: true }, 'Enviar').findComponent(NLoader).props('label')).toBe('Cargando')
    const english = mount(NButton, {
      props: { loading: true },
      slots: { default: 'Send' },
      global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } },
    })
    expect(english.findComponent(NLoader).props('label')).toBe('Loading')
    expect(english.find('svg.loader').attributes('aria-label')).toBe('Loading')
  })

  it('sustituir un icono con registerIcons cambia el dibujado y se restaura', async () => {
    const { icons, registerIcons } = await import('../src/icons')
    const { defineComponent, h } = await import('vue')
    const original = icons.plus
    registerIcons({ plus: defineComponent({ render: () => h('i', { class: 'icono-propio' }) }) })
    try {
      expect(render({ icon: 'plus', label: 'Agregar' }).find('.icono-propio').exists()).toBe(true)
    } finally {
      registerIcons({ plus: original })
    }
    expect(render({ icon: 'plus', label: 'Agregar' }).find('.icono-propio').exists()).toBe(false)
  })
})
