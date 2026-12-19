import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaTextarea from '../src/components/NebulaTextarea.vue'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function textarea(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaTextarea, {
    props: {
      label: 'Notas',
      modelValue: '',
      'onUpdate:modelValue': (value: unknown) => wrapper?.setProps({ modelValue: value as string }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const area = (w: VueWrapper) => w.find('textarea')
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const counter = (w: VueWrapper) => w.find('.ta-count')

describe('NebulaTextarea límite', () => {
  it('con maxlength 10 pegar 20 caracteres deja 10 y el contador dice 10 / 10', async () => {
    const w = textarea({ maxlength: 10 })
    await area(w).setValue('x'.repeat(20))
    expect(models(w)).toEqual(['x'.repeat(10)])
    expect(area(w).element.value).toBe('x'.repeat(10))
    expect(counter(w).text()).toBe('10 / 10')
  })

  it('asignar desde fuera un texto que supera el límite lo recorta y avisa al modelo', async () => {
    const w = textarea({ maxlength: 5 })
    await w.setProps({ modelValue: 'abcdefghij' })
    expect(models(w)).toEqual(['abcde'])
    expect(area(w).element.value).toBe('abcde')
  })

  it('un texto inicial que supera el límite se recorta al montar', () => {
    const w = textarea({ maxlength: 3, modelValue: 'abcdef' })
    expect(models(w)).toEqual(['abc'])
  })

  it('maxlength 0 no admite texto y el contador dice 0 / 0', async () => {
    const w = textarea({ maxlength: 0 })
    await area(w).setValue('hola')
    expect(models(w)).toEqual([''])
    expect(counter(w).text()).toBe('0 / 0')
  })

  it.each([-1, Number.NaN])('un maxlength %s no limita ni muestra contador', async (maxlength) => {
    const w = textarea({ maxlength })
    await area(w).setValue('x'.repeat(50))
    expect(models(w)).toEqual(['x'.repeat(50)])
    expect(w.find('.ta-count').exists()).toBe(false)
    expect(area(w).attributes('maxlength')).toBeUndefined()
  })

  it('un pegado enorme se recorta sin truenos', async () => {
    const w = textarea({ maxlength: 20 })
    await area(w).setValue('y'.repeat(500_000))
    expect(models(w)![0]).toHaveLength(20)
  })

  it('un emoji en el límite no se parte', async () => {
    const w = textarea({ maxlength: 3 })
    await area(w).setValue('ab😀')
    expect(models(w)).toEqual(['ab'])
    expect(counter(w).text()).toBe('2 / 3')
  })

  it('un emoji cuenta como dos unidades en el contador', () => {
    expect(counter(textarea({ maxlength: 10, modelValue: '😀' })).text()).toBe('2 / 10')
  })

  it('el atributo maxlength se declara en el campo', () => {
    expect(area(textarea({ maxlength: 7 })).attributes('maxlength')).toBe('7')
  })

  it('sin showCounter no hay contador', () => {
    expect(textarea({ maxlength: 10, showCounter: false }).find('.ta-count').exists()).toBe(false)
  })

  it('sin límite no hay contador aunque showCounter sea verdadero', () => {
    expect(textarea().find('.ta-count').exists()).toBe(false)
  })
})

describe('NebulaTextarea niveles del contador', () => {
  it.each([
    [8, 'normal', ''],
    [9, 'warning', 'warning'],
    [10, 'error', 'error'],
  ])('con %i de 10 el nivel es %s', (length, level, icon) => {
    const w = textarea({ maxlength: 10, modelValue: 'x'.repeat(length) })
    expect(counter(w).classes()).toContain(`is-${level}`)
    expect(w.find('.ta-limit').classes()).toContain(`is-${level}`)
    const iconNode = w.find('.ta-limit').findComponent(NebulaIcon)
    if (icon) expect(iconNode.props('name')).toBe(icon)
    else expect(iconNode.exists()).toBe(false)
  })

  it('el aviso lleva icono y texto y se anuncia con aria-live polite', () => {
    const w = textarea({ maxlength: 10, modelValue: 'x'.repeat(10) })
    expect(w.find('.ta-limit').attributes('aria-live')).toBe('polite')
    expect(w.find('.ta-limit').text()).toBe('Límite alcanzado')
    const near = textarea({ maxlength: 10, modelValue: 'x'.repeat(9) })
    expect(near.find('.ta-limit').text()).toBe('Cerca del límite')
  })

  it('el contador usa cifras tabulares', () => {
    expect(counter(textarea({ maxlength: 10 })).classes()).toContain('n-num')
  })

  it('los textos salen del diccionario', () => {
    const w = textarea({ maxlength: 10, modelValue: 'x'.repeat(10) }, { provide: provideI18n(echoI18n) })
    expect(counter(w).text()).toBe('⟦nebula.textarea.counter {"n":10,"max":10}⟧')
    expect(w.find('.ta-limit').text()).toBe('⟦nebula.textarea.atLimit⟧')
  })
})

describe('NebulaTextarea estructura y autoajuste', () => {
  it('declara filas mínimas y asocia la etiqueta', () => {
    const w = textarea({ minRows: 5 })
    expect(area(w).attributes('rows')).toBe('5')
    expect(w.find('label').attributes('for')).toBe(area(w).attributes('id'))
  })

  it('con autoajuste fija la altura desde scrollHeight', async () => {
    const w = textarea()
    Object.defineProperty(area(w).element, 'scrollHeight', { configurable: true, value: 120 })
    await area(w).setValue('a\nb\nc')
    expect((area(w).element as HTMLTextAreaElement).style.height).toBe('120px')
  })

  it('con maxRows la altura se detiene y aparece desplazamiento interno', async () => {
    const w = textarea({ maxRows: 5 })
    const element = area(w).element as HTMLTextAreaElement
    Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 500 })
    const spy = vi.spyOn(window, 'getComputedStyle').mockReturnValue({ lineHeight: '20px', paddingTop: '4px', paddingBottom: '4px' } as CSSStyleDeclaration)
    try {
      await area(w).setValue('x')
      expect(element.style.height).toBe('108px')
      expect(element.style.overflowY).toBe('auto')
      Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 60 })
      await area(w).setValue('xy')
      expect(element.style.height).toBe('60px')
      expect(element.style.overflowY).toBe('hidden')
    } finally {
      spy.mockRestore()
    }
  })

  it('sin autoajuste no toca la altura', async () => {
    const w = textarea({ autosize: false })
    await area(w).setValue('a\nb')
    expect((area(w).element as HTMLTextAreaElement).style.height).toBe('')
  })

  it('al cambiar la densidad recalcula la altura', async () => {
    const w = textarea()
    const element = area(w).element as HTMLTextAreaElement
    Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 77 })
    document.documentElement.setAttribute('data-density', 'compact')
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(element.style.height).toBe('77px')
    document.documentElement.removeAttribute('data-density')
  })

  it('al desmontar desconecta el observador de la densidad', () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    const w = textarea()
    expect(disconnect).not.toHaveBeenCalled()
    w.unmount()
    wrapper = undefined
    expect(disconnect).toHaveBeenCalledTimes(1)
    disconnect.mockRestore()
  })

  it('el observador vigila solo el atributo de densidad del documento', () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe')
    textarea()
    expect(observe).toHaveBeenCalledWith(document.documentElement, { attributes: true, attributeFilter: ['data-density'] })
    observe.mockRestore()
  })
})

describe('NebulaTextarea mensajes y bloqueos', () => {
  it('un error se muestra con icono, texto y se asocia al campo', () => {
    const w = textarea({ error: 'Obligatorio' })
    const alert = w.find('[role=alert]')
    expect(alert.text()).toBe('Obligatorio')
    expect(alert.findComponent(NebulaIcon).props('name')).toBe('error')
    expect(area(w).attributes('aria-invalid')).toBe('true')
    expect(area(w).attributes('aria-describedby')).toBe(w.find('.ta-foot').attributes('id'))
    expect(w.classes()).toContain('is-error')
  })

  it('la ayuda se muestra sin error', () => {
    const w = textarea({ hint: 'Máximo visible para el cliente' })
    expect(w.find('.ta-hint').text()).toBe('Máximo visible para el cliente')
    expect(area(w).attributes('aria-invalid')).toBeUndefined()
  })

  it('sin pie no declara aria-describedby', () => {
    expect(area(textarea()).attributes('aria-describedby')).toBeUndefined()
    expect(textarea().find('.ta-foot').exists()).toBe(false)
  })

  it('deshabilitado bloquea el campo', () => {
    const w = textarea({ disabled: true })
    expect(area(w).attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })
})

describe('NebulaTextarea camino feliz', () => {
  it('escribir texto multilínea lo emite tal cual', async () => {
    const w = textarea({ maxlength: 100 })
    await area(w).setValue('línea 1\nlínea 2')
    expect(models(w)).toEqual(['línea 1\nlínea 2'])
    expect(counter(w).text()).toBe('15 / 100')
  })
})

describe('NebulaTextarea en inglés', () => {
  it('el aviso y el contador se traducen', async () => {
    const { createI18n } = await import('../src/utils/i18n')
    const { provideI18n: provide } = await import('./support/echo-i18n')
    const w = textarea({ maxlength: 10, modelValue: 'x'.repeat(10) }, { provide: provide(createI18n({ locale: 'en' })) })
    expect(w.find('.ta-limit').text()).toBe('Limit reached')
    expect(counter(w).text()).toBe('10 / 10')
  })
})
