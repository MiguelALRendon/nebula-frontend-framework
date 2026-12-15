import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import NSelect from '../src/components/NSelect.vue'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'

const OPTIONS = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gama' },
]

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function select(props: Record<string, unknown> = {}) {
  wrapper = mount(NSelect, { props: { options: OPTIONS, label: 'Letra', ...props }, attachTo: document.body })
  return wrapper
}
const list = () => document.body.querySelector<HTMLElement>('[role=listbox]')
const key = async (name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  list()!.dispatchEvent(event)
  await nextTick()
  return event
}
const activeLabel = () => document.getElementById(list()!.getAttribute('aria-activedescendant')!)!.textContent!.trim()

describe('NSelect con useListbox', () => {
  it('al abrir activa la opción elegida y las flechas se mueven con vuelta', async () => {
    const w = select({ modelValue: 'b' })
    await w.find('button').trigger('click')
    await nextTick()
    expect(activeLabel()).toBe('Beta')
    await key('ArrowDown')
    await key('ArrowDown')
    expect(activeLabel()).toBe('Alfa')
    await key('ArrowUp')
    expect(activeLabel()).toBe('Gama')
  })

  it('sin valor abre con la primera activa', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    expect(activeLabel()).toBe('Alfa')
  })

  it('Enter elige la activa y cierra', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    await key('ArrowDown')
    const event = await key('Enter')
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')).toEqual([['b']])
    expect(list()).toBeNull()
  })

  it('Escape cierra y devuelve el foco al botón', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    await key('Escape')
    expect(list()).toBeNull()
    expect(document.activeElement).toBe(w.find('button').element)
  })

  it('deshabilitado no abre', async () => {
    const w = select({ disabled: true })
    await w.find('button').trigger('click')
    expect(list()).toBeNull()
  })

  it('las opciones usan los identificadores del listbox compartido', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    const ids = [...document.body.querySelectorAll('[role=option]')].map((option) => option.id)
    expect(ids.every((value) => /-opt-\d$/.test(value))).toBe(true)
  })
})

describe('NSelect teclado, capa y presentación', () => {
  it('ArrowDown y ArrowUp desde el botón abren con la elegida activa', async () => {
    const w = select({ modelValue: 'c' })
    await w.find('button').trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(activeLabel()).toBe('Gama')
  })

  it('Espacio elige la activa', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    await key('ArrowDown')
    expect((await key(' ')).defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')).toEqual([['b']])
  })

  it('H9: Tab cierra la lista, deja el foco en el botón y no bloquea el salto al siguiente', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    const event = await key('Tab')
    expect(event.defaultPrevented).toBe(false)
    expect(list()).toBeNull()
    expect(document.activeElement).toBe(w.find('button').element)
  })

  it('H8: sin opciones, abrir con flecha y confirmar no falla ni emite', async () => {
    const errors: unknown[] = []
    wrapper = mount(NSelect, {
      props: { options: [], label: 'Vacío' },
      global: { config: { errorHandler: (error) => errors.push(error) } },
      attachTo: document.body,
    })
    await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await key('Enter')
    await key(' ')
    await nextTick()
    expect(errors).toEqual([])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('Home y End saltan a los extremos', async () => {
    const w = select({ modelValue: 'b' })
    await w.find('button').trigger('click')
    await nextTick()
    await key('End')
    expect(activeLabel()).toBe('Gama')
    await key('Home')
    expect(activeLabel()).toBe('Alfa')
  })

  it('pasar el puntero sobre una opción la activa y el clic la elige', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    const options = document.body.querySelectorAll<HTMLElement>('[role=option]')
    options[2].dispatchEvent(new Event('pointerenter'))
    await nextTick()
    expect(activeLabel()).toBe('Gama')
    options[2].click()
    expect(w.emitted('update:modelValue')).toEqual([['c']])
  })

  it('un clic fuera cierra sin devolver el foco y dentro no cierra', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    list()!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(list()).not.toBeNull()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(list()).toBeNull()
    expect(document.activeElement).not.toBe(w.find('button').element)
  })

  it('el clic en el botón abierto cierra', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    await w.find('button').trigger('click')
    expect(list()).toBeNull()
  })

  it.each([
    ['un campo más ancho que la ventana', 24, 2000, 100, '8px', `${window.innerWidth - 16}px`],
    ['una lista que se saldría por la derecha', window.innerWidth - 100, 80, 200, `${window.innerWidth - 208}px`, '80px'],
    ['una lista que cabe', 10, 200, 200, '10px', '200px'],
    ['un campo desplazado fuera por la izquierda', -16, 200, 200, '8px', '200px'],
  ])('con %s coloca la lista dentro del viewport', async (_case, left, width, listWidth, x, minWidth) => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => listWidth })
    const w = select()
    w.find('button').element.getBoundingClientRect = () => ({ left, top: 10, bottom: 50, width }) as DOMRect
    await w.find('button').trigger('click')
    await nextTick()
    await nextTick()
    expect([list()!.style.left, list()!.style.minWidth]).toEqual([x, minWidth])
    delete (HTMLElement.prototype as { offsetWidth?: number }).offsetWidth
  })

  it('sin espacio abajo abre hacia arriba y con espacio hacia abajo', async () => {
    const w = select()
    w.find('button').element.getBoundingClientRect = () => ({ left: 10, top: window.innerHeight - 50, bottom: window.innerHeight - 10, width: 200 }) as DOMRect
    await w.find('button').trigger('click')
    await nextTick()
    expect(list()!.style.transform).toBe('translateY(-100%)')
    expect(list()!.style.minWidth).toBe('200px')
    await w.find('button').trigger('click')
    w.find('button').element.getBoundingClientRect = () => ({ left: 10, top: 10, bottom: 50, width: 200 }) as DOMRect
    await w.find('button').trigger('click')
    await nextTick()
    expect(list()!.style.transform).toBe('')
    expect(list()!.style.top).toBe('58px')
  })

  it('muestra el valor elegido, su icono, el error con alerta o la ayuda', () => {
    const w = select({ modelValue: 'a', options: [{ value: 'a', label: 'Alfa', icon: 'star' }], error: 'Falta', required: true, icon: 'search' })
    expect(w.find('.val').text()).toBe('Alfa')
    const [labelId, valueId] = w.find('button').attributes('aria-labelledby')!.split(' ')
    expect(w.find(`#${labelId}`).text()).toContain('Letra')
    expect(w.find(`#${valueId}`).text()).toBe('Alfa')
    expect(w.find('.n-field-note').attributes('role')).toBe('alert')
    expect(w.find('.n-field-note').text()).toBe('Falta')
    expect(w.find('.req').exists()).toBe(true)
    expect(w.find('.lead').exists()).toBe(true)
    wrapper!.unmount()
    const hint = select({ hint: 'Elige una', placeholder: 'Ninguna' })
    expect(hint.find('.n-field-note').text()).toBe('Elige una')
    expect(hint.find('.n-field-note').attributes('role')).toBeUndefined()
    expect(hint.find('.val').text()).toBe('Ninguna')
    wrapper!.unmount()
    const bare = select({ label: undefined })
    expect(bare.find('label').exists()).toBe(false)
    expect(bare.find('button').attributes('aria-labelledby')).toBeUndefined()
    expect(bare.find('.val').text()).toBe('Seleccionar…')
  })

  it('desmontar retira el escucha de clic fuera', async () => {
    const w = select()
    await w.find('button').trigger('click')
    const remove = vi.spyOn(document, 'removeEventListener')
    w.unmount()
    wrapper = undefined
    expect(remove).toHaveBeenCalledWith('pointerdown', expect.any(Function), true)
  })
})

describe('NSelect dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() =>
      h(NSelect, {
        options: [
          { value: 'a', label: 'Alfa' },
          { value: 'b', label: 'Beta' },
        ],
        label: 'Letra',
      }),
    )
    node('.is-select button')!.click()
    await flushPromises()
    expect(levelOf(node('[role=listbox]')!)).toBeGreaterThan(dialogLevel())
    await escape()
    expect(node('[role=listbox]')).toBeNull()
    expect(open.value).toBe(true)
    await escape()
    expect(open.value).toBe(false)
    view.unmount()
  })
})
