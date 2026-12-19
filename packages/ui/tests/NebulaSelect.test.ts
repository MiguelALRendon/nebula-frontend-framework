import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import NebulaSelect from '../src/components/NebulaSelect.vue'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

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
  wrapper = mount(NebulaSelect, { props: { options: OPTIONS, label: 'Letra', ...props }, attachTo: document.body })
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

describe('NebulaSelect con useListbox', () => {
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

describe('NebulaSelect teclado, capa y presentación', () => {
  it('ArrowDown y ArrowUp desde el botón abren con la elegida activa', async () => {
    const w = select({ modelValue: 'c' })
    await w.find('button').trigger('keydown', { key: 'ArrowUp' })
    await flushPromises()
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
    wrapper = mount(NebulaSelect, {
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
    ['un campo más ancho que la ventana', 24, 2000, '8px', `${window.innerWidth - 16}px`],
    ['una lista que se saldría por la derecha', window.innerWidth - 100, 200, `${window.innerWidth - 208}px`, '200px'],
    ['una lista que cabe', 10, 200, '10px', '200px'],
    ['un campo desplazado fuera por la izquierda', -16, 200, '8px', '200px'],
  ])('con %s coloca la lista dentro del viewport', async (_case, left, width, x, listWidth) => {
    const w = select()
    w.find('button').element.getBoundingClientRect = () => ({ left, top: 10, bottom: 50, width }) as DOMRect
    await w.find('button').trigger('click')
    await flushPromises()
    expect([list()!.style.left, list()!.style.width]).toEqual([x, listWidth])
  })

  it('sin espacio abajo abre hacia arriba y con espacio hacia abajo', async () => {
    const w = select()
    w.find('button').element.getBoundingClientRect = () =>
      ({ left: 10, top: window.innerHeight - 50, bottom: window.innerHeight - 10, right: 210, width: 200 }) as DOMRect
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 300 })
    await w.find('button').trigger('click')
    await flushPromises()
    expect(list()!.style.transformOrigin).toBe('bottom left')
    expect(list()!.style.width).toBe('200px')
    await w.find('button').trigger('click')
    await flushPromises()
    w.find('button').element.getBoundingClientRect = () => ({ left: 10, top: 10, bottom: 50, right: 210, width: 200 }) as DOMRect
    await w.find('button').trigger('click')
    await flushPromises()
    delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight
    expect(list()!.style.transformOrigin).toBe('top left')
    expect(list()!.style.top).toBe('58px')
  })

  it('la lista no supera el alto máximo aunque haya espacio', async () => {
    const w = select()
    w.find('button').element.getBoundingClientRect = () => ({ left: 10, top: 10, bottom: 50, right: 210, width: 200 }) as DOMRect
    await w.find('button').trigger('click')
    await flushPromises()
    expect(Number.parseInt(list()!.style.maxHeight, 10)).toBeLessThanOrEqual(280)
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

describe('NebulaSelect dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() =>
      h(NebulaSelect, {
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

describe('NebulaSelect densidad y descripción', () => {
  it('cada opción mide al menos el alto de opción del token y el relleno sale de tokens', () => {
    expect(declaredIn('components/NebulaSelect.vue', 'li', 'min-height')).toBe('var(--h-option)')
    expect(declaredIn('components/NebulaSelect.vue', 'li', 'padding')).toBe('var(--sp-2) var(--sp-4)')
  })

  it('sin mensaje ni descripción externa no declara aria-describedby', () => {
    expect(select().find('button').attributes('aria-describedby')).toBeUndefined()
  })

  it.each([{ error: 'Falta' }, { hint: 'Ayuda' }])('con %j apunta a su propio mensaje', (props) => {
    const w = select(props)
    const id = w.find('button').attributes('aria-describedby')!
    expect(w.find(`#${id}`).text()).not.toBe('')
  })

  it('concatena la descripción externa antes del mensaje propio', () => {
    const w = select({ describedBy: 'externo', hint: 'Ayuda' })
    const [external, own] = w.find('button').attributes('aria-describedby')!.split(' ')
    expect(external).toBe('externo')
    expect(w.find(`#${own}`).text()).toBe('Ayuda')
  })

  it('con solo la descripción externa la conserva', () => {
    expect(select({ describedBy: 'externo' }).find('button').attributes('aria-describedby')).toBe('externo')
  })

  it('un id propio y invalid se conservan', () => {
    const w = select({ id: 'letra', invalid: true })
    expect(w.find('button').attributes()).toMatchObject({ id: 'letra', 'aria-invalid': 'true' })
  })

  it('al cerrar con un clic fuera retira las escuchas de desplazamiento y tamaño', async () => {
    const removed = [vi.spyOn(document, 'removeEventListener'), vi.spyOn(window, 'removeEventListener')]
    const w = select()
    await w.find('button').trigger('click')
    await flushPromises()
    removed.forEach((spy) => spy.mockClear())
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(removed[0].mock.calls.map((call) => call[0])).toContain('scroll')
    expect(removed[1].mock.calls.map((call) => call[0])).toContain('resize')
  })
})

describe('NebulaSelect vacío, paginación y búsqueda por letra', () => {
  it('sin opciones muestra el texto y no apunta a ids inexistentes', async () => {
    const w = select({ options: [] })
    await w.find('button').trigger('click')
    await nextTick()
    expect(list()!.textContent).toContain('Sin opciones')
    expect(list()!.hasAttribute('aria-activedescendant')).toBe(false)
  })

  it('el disparador declara aria-controls solo abierto', async () => {
    const w = select()
    expect(w.find('button').attributes('aria-controls')).toBeUndefined()
    await w.find('button').trigger('click')
    await nextTick()
    expect(w.find('button').attributes('aria-controls')).toBe(list()!.id)
  })

  it('PageDown y PageUp mueven la opción activa sin dar la vuelta', async () => {
    const many = Array.from({ length: 25 }, (_, index) => ({ value: `v${index}`, label: `Opción ${index}` }))
    const w = select({ options: many })
    await w.find('button').trigger('click')
    await nextTick()
    await key('PageDown')
    expect(activeLabel()).toBe('Opción 10')
    await key('PageDown')
    await key('PageDown')
    expect(activeLabel()).toBe('Opción 24')
    await key('PageUp')
    expect(activeLabel()).toBe('Opción 14')
  })

  it('una letra salta a la opción que empieza por ella', async () => {
    const w = select()
    await w.find('button').trigger('click')
    await nextTick()
    vi.useFakeTimers({ toFake: ['Date'] })
    await key('g')
    expect(activeLabel()).toBe('Gama')
    vi.setSystemTime(Date.now() + 1000)
    await key('b')
    vi.useRealTimers()
    expect(activeLabel()).toBe('Beta')
  })
})
