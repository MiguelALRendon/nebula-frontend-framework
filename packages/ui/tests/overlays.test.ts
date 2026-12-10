import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, withDirectives } from 'vue'
import GlassMenu from '../src/components/GlassMenu.vue'
import NModal from '../src/components/NModal.vue'
import TooltipHost from '../src/components/TooltipHost.vue'
import { closeMenu, menu, openMenu } from '../src/stores/menu'
import { vCtx } from '../src/utils/ctx'
import { lastPointer } from '../src/utils/pointer'
import { tip, vTooltip } from '../src/utils/tooltip'

enableAutoUnmount(afterEach)

const settle = async () => {
  for (let index = 0; index < 4; index += 1) await nextTick()
}
const key = (target: EventTarget, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}

afterEach(() => {
  closeMenu()
  tip.show = false
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('menu store', () => {
  it('abrir guarda ítems, posición, título, alineación y el elemento a reenfocar', () => {
    const origin = document.createElement('button')
    document.body.appendChild(origin)
    origin.focus()
    openMenu([{ label: 'A' }], 10, 20, { title: 'Acciones', align: 'right' })
    expect(menu).toMatchObject({ open: true, x: 10, y: 20, title: 'Acciones', align: 'right' })
    expect(menu.returnFocus).toBe(origin)
    closeMenu()
    expect(menu.open).toBe(false)
  })

  it('sin opciones el título queda vacío y la alineación a la izquierda', () => {
    openMenu([], 1, 2)
    expect(menu.title).toBe('')
    expect(menu.align).toBe('left')
  })
})

describe('GlassMenu', () => {
  function host() {
    return mount(GlassMenu, { attachTo: document.body })
  }
  const items = () => [...document.body.querySelectorAll<HTMLElement>('[role=menuitem]')]
  const surface = () => document.body.querySelector<HTMLElement>('[role=menu]')

  it('al abrir se coloca, toma el foco, muestra título, iconos, marcas y atajos, y se nombra', async () => {
    const w = host()
    openMenu([{ label: 'Editar', icon: 'edit', hint: 'E' }, { divider: true }, { label: 'Fijado', checked: true }, { label: 'Borrar', danger: true }], 100, 120, { title: 'Proyecto' })
    await settle()
    expect(surface()).not.toBeNull()
    expect(document.activeElement).toBe(surface())
    expect(surface()!.getAttribute('aria-label')).toBe('Proyecto')
    expect(document.body.querySelector('.mt')!.textContent).toBe('Proyecto')
    expect(document.body.querySelectorAll('hr')).toHaveLength(1)
    expect(items()).toHaveLength(3)
    expect(items()[0].querySelector('kbd')!.textContent).toBe('E')
    expect(items()[2].classList.contains('danger')).toBe(true)
    expect(surface()!.style.left).toBe('100px')
    expect(surface()!.style.top).toBe('120px')
    w.unmount()
  })

  it('H2: el foco entra al menú solo cuando ya es visible', async () => {
    const seen: string[] = []
    const original = HTMLElement.prototype.focus
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute('role') === 'menu') seen.push(this.style.visibility)
      original.call(this)
    })
    host()
    openMenu([{ label: 'A' }], 10, 10)
    await settle()
    expect(seen).toEqual([''])
    expect(document.activeElement).toBe(surface())
  })

  it('sin título se nombra «Menú»', async () => {
    host()
    openMenu([{ label: 'A' }], 1, 1)
    await settle()
    expect(surface()!.getAttribute('aria-label')).toBe('Menú')
    expect(document.body.querySelector('.mt')).toBeNull()
  })

  it('alineado a la derecha se abre hacia la izquierda del punto y no se sale de la ventana', async () => {
    host()
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200)
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(300)
    openMenu([{ label: 'A' }], 150, window.innerHeight - 20, { align: 'right' })
    await settle()
    expect(surface()!.style.left).toBe('12px')
    expect(Number.parseFloat(surface()!.style.top)).toBeLessThan(window.innerHeight - 20)
  })

  it('las flechas recorren solo los ítems habilitados con vuelta y Enter ejecuta la acción', async () => {
    const action = vi.fn()
    host()
    openMenu([{ label: 'A' }, { label: 'B', disabled: true }, { divider: true }, { label: 'C', action }], 1, 1)
    await settle()
    key(surface()!, 'ArrowDown')
    await nextTick()
    expect(items()[0].classList.contains('act')).toBe(true)
    key(surface()!, 'ArrowDown')
    await nextTick()
    expect(items()[2].classList.contains('act')).toBe(true)
    key(surface()!, 'ArrowDown')
    await nextTick()
    expect(items()[0].classList.contains('act')).toBe(true)
    key(surface()!, 'ArrowUp')
    await nextTick()
    expect(items()[2].classList.contains('act')).toBe(true)
    const enter = key(surface()!, 'Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(action).toHaveBeenCalledTimes(1)
    expect(menu.open).toBe(false)
  })

  it.each(['Enter', 'clic'])('N2: ejecutar un elemento con %s devuelve el foco al origen antes de la acción', async (way) => {
    const origin = document.createElement('button')
    document.body.appendChild(origin)
    origin.focus()
    let focusedDuringAction: Element | null = null
    host()
    openMenu([{ label: 'A', action: () => (focusedDuringAction = document.activeElement) }], 1, 1)
    await settle()
    if (way === 'Enter') {
      key(surface()!, 'ArrowDown')
      key(surface()!, 'Enter')
    } else items()[0].click()
    await settle()
    expect(focusedDuringAction).toBe(origin)
    expect(document.activeElement).toBe(origin)
  })

  it('Enter sin ítem activo no hace nada', async () => {
    host()
    openMenu([{ label: 'A' }], 1, 1)
    await settle()
    expect(key(surface()!, 'Enter').defaultPrevented).toBe(false)
    expect(menu.open).toBe(true)
  })

  it('Escape y Tab cierran y devuelven el foco al origen', async () => {
    const origin = document.createElement('button')
    document.body.appendChild(origin)
    host()
    for (const name of ['Escape', 'Tab']) {
      origin.focus()
      openMenu([{ label: 'A' }], 1, 1)
      await settle()
      key(surface()!, name)
      await settle()
      expect(menu.open).toBe(false)
      expect(document.activeElement).toBe(origin)
    }
  })

  it('un clic en un ítem deshabilitado no cierra y un clic fuera sí', async () => {
    const action = vi.fn()
    host()
    openMenu([{ label: 'A', disabled: true, action }, { label: 'B' }], 1, 1)
    await settle()
    items()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(menu.open).toBe(true)
    items()[0].dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(menu.open).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(menu.open).toBe(false)
  })

  it('pasar el puntero sobre un ítem lo activa y el clic lo ejecuta', async () => {
    const action = vi.fn()
    host()
    openMenu([{ label: 'A', action }], 1, 1)
    await settle()
    items()[0].dispatchEvent(new Event('pointerenter'))
    await nextTick()
    expect(items()[0].classList.contains('act')).toBe(true)
    items()[0].click()
    expect(action).toHaveBeenCalled()
  })
})

describe('vCtx', () => {
  const Host = defineComponent({
    props: { spec: { type: Function, required: true } },
    setup: (props) => () => withDirectives(h('div', { id: 'zona' }, [h('input', { id: 'texto' }), h('span', { id: 'dentro' })]), [[vCtx, props.spec]]),
  })

  it('el clic derecho abre el menú en el punto con los ítems y el título', () => {
    mount(Host, { props: { spec: () => ({ title: 'Fila', items: [{ label: 'Abrir' }] }) }, attachTo: document.body })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 50 })
    document.getElementById('dentro')!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(menu).toMatchObject({ open: true, x: 40, y: 50, title: 'Fila' })
    expect(menu.items).toEqual([{ label: 'Abrir' }])
  })

  it('una lista simple abre sin título y sin coordenadas usa la esquina del elemento', () => {
    mount(Host, { props: { spec: () => [{ label: 'Copiar' }] }, attachTo: document.body })
    const zone = document.getElementById('zona')!
    zone.getBoundingClientRect = () => ({ left: 10, bottom: 30 }) as DOMRect
    zone.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
    expect(menu).toMatchObject({ open: true, x: 34, y: 30, title: '' })
  })

  it('en un campo de texto conserva el menú nativo', () => {
    mount(Host, { props: { spec: () => [{ label: 'Copiar' }] }, attachTo: document.body })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    document.getElementById('texto')!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(menu.open).toBe(false)
  })

  it('al actualizar la directiva usa la especificación nueva', async () => {
    const w = mount(Host, { props: { spec: () => [{ label: 'Viejo' }] }, attachTo: document.body })
    await w.setProps({ spec: () => [{ label: 'Nuevo' }] })
    document.getElementById('zona')!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 1, clientY: 1 }))
    expect(menu.items).toEqual([{ label: 'Nuevo' }])
  })
})

describe('vTooltip y TooltipHost', () => {
  const Host = defineComponent({
    props: { text: { type: String, required: true } },
    setup: (props) => () => withDirectives(h('button', { id: 'boton' }, 'b'), [[vTooltip, props.text]]),
  })
  beforeEach(() => vi.useFakeTimers())

  it('tras 320 ms al pasar el ratón muestra el texto arriba del elemento y al salir lo oculta', async () => {
    mount(Host, { props: { text: 'Guardar' }, attachTo: document.body })
    const host = mount(TooltipHost, { attachTo: document.body })
    const button = document.getElementById('boton')!
    button.getBoundingClientRect = () => ({ left: 100, width: 40, top: 200, bottom: 230 }) as DOMRect
    button.dispatchEvent(new Event('mouseenter'))
    vi.advanceTimersByTime(319)
    expect(tip.show).toBe(false)
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(tip).toMatchObject({ show: true, text: 'Guardar', x: 120, y: 190, below: false })
    const bubble = document.body.querySelector<HTMLElement>('[role=tooltip]')!
    expect(bubble.textContent).toBe('Guardar')
    expect(bubble.classList.contains('below')).toBe(false)
    expect(bubble.style.left).toBe('120px')
    button.dispatchEvent(new Event('mouseleave'))
    expect(tip.show).toBe(false)
    host.unmount()
  })

  it('cerca del borde superior se muestra debajo', async () => {
    mount(Host, { props: { text: 'Arriba' }, attachTo: document.body })
    const host = mount(TooltipHost, { attachTo: document.body })
    const button = document.getElementById('boton')!
    button.getBoundingClientRect = () => ({ left: 0, width: 20, top: 63, bottom: 80 }) as DOMRect
    button.dispatchEvent(new Event('focus'))
    vi.advanceTimersByTime(320)
    await nextTick()
    expect(tip).toMatchObject({ below: true, y: 90 })
    expect(document.body.querySelector('[role=tooltip]')!.classList.contains('below')).toBe(true)
    host.unmount()
  })

  it('a 64 px del borde ya se muestra arriba', () => {
    mount(Host, { props: { text: 'x' }, attachTo: document.body })
    const button = document.getElementById('boton')!
    button.getBoundingClientRect = () => ({ left: 0, width: 20, top: 64, bottom: 80 }) as DOMRect
    button.dispatchEvent(new Event('mouseenter'))
    vi.advanceTimersByTime(320)
    expect(tip.below).toBe(false)
  })

  it('el blur y la pulsación cancelan uno pendiente y el texto se actualiza', async () => {
    const w = mount(Host, { props: { text: 'Uno' }, attachTo: document.body })
    const button = document.getElementById('boton')!
    button.getBoundingClientRect = () => ({ left: 0, width: 20, top: 300, bottom: 320 }) as DOMRect
    button.dispatchEvent(new Event('mouseenter'))
    button.dispatchEvent(new Event('blur'))
    vi.advanceTimersByTime(400)
    expect(tip.show).toBe(false)
    button.dispatchEvent(new Event('mouseenter'))
    button.dispatchEvent(new Event('pointerdown'))
    vi.advanceTimersByTime(400)
    expect(tip.show).toBe(false)
    await w.setProps({ text: 'Dos' })
    button.dispatchEvent(new Event('mouseenter'))
    vi.advanceTimersByTime(400)
    expect(tip.text).toBe('Dos')
  })
})

describe('lastPointer', () => {
  it('guarda el último punto pulsado', () => {
    window.dispatchEvent(new PointerEvent('pointerdown', { clientX: 12, clientY: 34 }))
    expect(lastPointer).toMatchObject({ x: 12, y: 34 })
  })

  it('Enter o Espacio sobre un elemento enfocado usan su centro', () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    button.getBoundingClientRect = () => ({ left: 10, top: 20, width: 40, height: 10 }) as DOMRect
    button.focus()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(lastPointer).toMatchObject({ x: 30, y: 25 })
    button.getBoundingClientRect = () => ({ left: 0, top: 0, width: 10, height: 10 }) as DOMRect
    window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
    expect(lastPointer).toMatchObject({ x: 5, y: 5 })
  })

  it('otra tecla o el foco en el cuerpo no lo cambian', () => {
    window.dispatchEvent(new PointerEvent('pointerdown', { clientX: 1, clientY: 2 }))
    const button = document.createElement('button')
    document.body.appendChild(button)
    button.focus()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    expect(lastPointer).toMatchObject({ x: 1, y: 2 })
    button.blur()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(lastPointer).toMatchObject({ x: 1, y: 2 })
  })
})

describe('NModal', () => {
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent')
  afterEach(() => {
    if (original) Object.defineProperty(HTMLElement.prototype, 'offsetParent', original)
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetParent
  })
  function modal(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mount(NModal, {
      props: { modelValue: false, title: 'Detalle', 'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }), ...props },
      slots: { default: '<input id="primero" /><button id="ultimo">ok</button>', ...slots },
      attachTo: document.body,
    })
  }
  let wrapper: ReturnType<typeof modal>
  const dialog = () => document.body.querySelector<HTMLElement>('[role=dialog]')

  it('al abrir muestra el diálogo con nombre, ancho y pie opcional; Escape cierra y devuelve el foco', async () => {
    const origin = document.createElement('button')
    document.body.appendChild(origin)
    origin.focus()
    wrapper = modal({ width: 400 }, { footer: '<span id="pie">pie</span>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(dialog()!.getAttribute('aria-label')).toBe('Detalle')
    expect(dialog()!.style.width).toBe('400px')
    expect(document.getElementById('pie')).not.toBeNull()
    const escape = key(document, 'Escape')
    expect(escape.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    await settle()
    expect(document.activeElement).toBe(origin)
  })

  it('el ancho por defecto es 560 y sin pie no hay footer', async () => {
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(dialog()!.style.width).toBe('560px')
    expect(document.body.querySelector('.df')).toBeNull()
  })

  it('Tab desde el último vuelve al primero y Shift+Tab desde el primero va al último', async () => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', { configurable: true, get: () => document.body })
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    const focusable = [...dialog()!.querySelectorAll<HTMLElement>('button,input')]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    last.focus()
    expect(key(document, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(first)
    expect(key(document, 'Tab', { shiftKey: true }).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(last)
    document.getElementById('primero')!.focus()
    expect(key(document, 'Tab').defaultPrevented).toBe(false)
    expect(key(document, 'a').defaultPrevented).toBe(false)
  })

  it('sin elementos visibles el Tab no se intercepta', async () => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', { configurable: true, get: () => null })
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(key(document, 'Tab').defaultPrevented).toBe(false)
  })

  it('el botón cerrar y el clic en el fondo cierran; al cerrar se deja de escuchar el teclado', async () => {
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    document.body.querySelector<HTMLElement>('[aria-label="Cerrar ventana"]')!.click()
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    await settle()
    key(document, 'Escape')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    await wrapper.setProps({ modelValue: true })
    await settle()
    document.body.querySelector<HTMLElement>('.scrim')!.click()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2)
  })

  it('flotante se arrastra por la cabecera y deja de moverse al soltar', async () => {
    wrapper = modal({ floating: true })
    await wrapper.setProps({ modelValue: true })
    await settle()
    const head = document.body.querySelector<HTMLElement>('.dh')!
    expect(head.classList.contains('grab')).toBe(true)
    head.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 25 }))
    await nextTick()
    expect(dialog()!.style.translate).toBe('30px 15px')
    window.dispatchEvent(new PointerEvent('pointerup'))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 90, clientY: 90 }))
    await nextTick()
    expect(dialog()!.style.translate).toBe('30px 15px')
  })

  it('sin flotante o sobre un botón la cabecera no arrastra', async () => {
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    const head = document.body.querySelector<HTMLElement>('.dh')!
    head.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 }))
    await nextTick()
    expect(dialog()!.style.translate).toBe('0px 0px')
    wrapper.unmount()
    wrapper = modal({ floating: true })
    await wrapper.setProps({ modelValue: true })
    await settle()
    document.body.querySelector<HTMLElement>('[aria-label="Cerrar ventana"]')!.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 }))
    await nextTick()
    expect(dialog()!.style.translate).toBe('0px 0px')
  })

  it('al entrar escala desde el último punto y enfoca el elemento marcado o el primero', async () => {
    lastPointer.x = 300
    lastPointer.y = 200
    wrapper = modal({}, { default: '<button id="a">a</button><input id="b" data-autofocus />' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    const vm = wrapper.vm as unknown as { $: { setupState: { onEnter: (el: Element) => void; afterEnter: () => Promise<void> } } }
    const fake = { offsetWidth: 100, offsetHeight: 50, style: {} as Record<string, string> } as unknown as HTMLElement
    vm.$.setupState.onEnter(fake)
    expect(fake.style.transformOrigin).toBe(`${300 - (window.innerWidth - 100) / 2}px ${200 - (window.innerHeight - 50) / 2}px`)
    await vm.$.setupState.afterEnter()
    expect(document.activeElement).toBe(document.getElementById('b'))
    wrapper.unmount()
    wrapper = modal({}, { default: '<button id="c">c</button>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    await (wrapper.vm as unknown as { $: { setupState: { afterEnter: () => Promise<void> } } }).$.setupState.afterEnter()
    expect((document.activeElement as HTMLElement).tagName).toBe('BUTTON')
  })

  it('desmontar GlassMenu retira el escucha de clic fuera', async () => {
    const w = mount(GlassMenu, { attachTo: document.body })
    openMenu([{ label: 'A' }], 1, 1)
    await settle()
    w.unmount()
    openMenu([{ label: 'B' }], 1, 1)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(menu.open).toBe(true)
  })

  it('desmontar retira el escucha de teclado', async () => {
    const remove = vi.spyOn(document, 'removeEventListener')
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    wrapper.unmount()
    expect(remove.mock.calls.some((call) => call[0] === 'keydown' && call[2] === true)).toBe(true)
  })
})
