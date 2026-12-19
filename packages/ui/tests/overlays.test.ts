import { afterEach, beforeEach, describe, expect, it, vi, beforeAll } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineComponent, h, nextTick, withDirectives, ref, type Ref } from 'vue'
import NebulaGlassMenu from '../src/components/NebulaGlassMenu.vue'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import NebulaFloatingWindow from '../src/components/NebulaFloatingWindow.vue'
import WindowFrame from '../src/components/internal/WindowFrame.vue'
import { setLocale } from '../src/utils/i18n'
import { useWindowDrag } from '../src/utils/useWindowDrag'
import { useModalFocus } from '../src/utils/useModalFocus'
import NebulaTooltipHost from '../src/components/NebulaTooltipHost.vue'
import { closeMenu, menu, openMenu } from '../src/stores/menu'
import { vCtx } from '../src/utils/ctx'
import { lastPointer, trackPointer } from '../src/utils/pointer'
import { tip, vTooltip } from '../src/utils/tooltip'
import { createToastsStore, NEBULA_TOASTS } from '../src/stores/toasts'
import { createMenuStore, NEBULA_MENU } from '../src/stores/menu'
import { createTooltipStore, NEBULA_TOOLTIP } from '../src/utils/tooltip'
import { createCtxDirective } from '../src/utils/ctx'
import NebulaToastHost from '../src/components/NebulaToastHost.vue'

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

describe('NebulaGlassMenu', () => {
  function host() {
    return mount(NebulaGlassMenu, { attachTo: document.body })
  }
  const items = () => [...document.body.querySelectorAll<HTMLElement>('[role=menuitem]')]
  const surface = () => document.body.querySelector<HTMLElement>('[role=menu]')

  it('al abrir se coloca, toma el foco, muestra título, iconos, marcas y atajos, y se nombra', async () => {
    const w = host()
    openMenu(
      [{ label: 'Editar', icon: 'edit', hint: 'E' }, { divider: true }, { label: 'Fijado', checked: true }, { label: 'Borrar', danger: true }],
      100,
      120,
      { title: 'Proyecto' },
    )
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
    items()[0].dispatchEvent(new Event('pointermove'))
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

describe('vTooltip y NebulaTooltipHost', () => {
  const Host = defineComponent({
    props: { text: { type: String, required: true } },
    setup: (props) => () => withDirectives(h('button', { id: 'boton' }, 'b'), [[vTooltip, props.text]]),
  })
  beforeEach(() => vi.useFakeTimers())

  it('tras 320 ms al pasar el ratón muestra el texto arriba del elemento y al salir lo oculta', async () => {
    mount(Host, { props: { text: 'Guardar' }, attachTo: document.body })
    const host = mount(NebulaTooltipHost, { attachTo: document.body })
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
    const host = mount(NebulaTooltipHost, { attachTo: document.body })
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
  beforeAll(() => trackPointer())

  it('seguir el puntero dos veces no duplica la escucha', () => {
    const add = vi.spyOn(window, 'addEventListener')
    trackPointer()
    expect(add).not.toHaveBeenCalled()
  })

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

describe('NebulaDialog con descripción', () => {
  it.each([
    ['con describedby enlaza el texto', 'detalle-dialogo', 'detalle-dialogo'],
    ['sin describedby no declara nada', undefined, undefined],
  ])('%s', async (_name, describedby, expected) => {
    const view = mount(NebulaDialog, {
      props: { modelValue: true, title: 'x', describedby },
      slots: { default: '<p id="detalle-dialogo">Detalle</p>' },
      attachTo: document.body,
      global: { stubs: { transition: false } },
    })
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')!.getAttribute('aria-describedby') ?? undefined).toBe(expected)
    view.unmount()
  })
})

describe('NebulaDialog y NebulaFloatingWindow', () => {
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent')
  afterEach(() => {
    if (original) Object.defineProperty(HTMLElement.prototype, 'offsetParent', original)
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetParent
  })
  function modal({ floating, ...props }: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mount((floating ? NebulaFloatingWindow : NebulaDialog) as typeof NebulaDialog, {
      props: { modelValue: false, title: 'Detalle', 'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }), ...props },
      slots: { default: '<input id="primero" /><button id="ultimo">ok</button>', ...slots },
      attachTo: document.body,
    })
  }
  let wrapper: ReturnType<typeof modal>
  const dialog = () => document.body.querySelector<HTMLElement>('[role=dialog]')

  it('al abrir muestra el diálogo con nombre, tamaño y pie opcional; Escape cierra y devuelve el foco', async () => {
    const origin = document.createElement('button')
    document.body.appendChild(origin)
    origin.focus()
    wrapper = modal({ size: 'lg' }, { footer: '<span id="pie">pie</span>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(dialog()!.getAttribute('aria-label')).toBe('Detalle')
    expect(dialog()!.classList).toContain('s-lg')
    expect(dialog()!.style.width).toBe('')
    expect(document.getElementById('pie')).not.toBeNull()
    const escape = key(document, 'Escape')
    expect(escape.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    await settle()
    expect(document.activeElement).toBe(origin)
  })

  it('el tamaño por defecto es md y sin pie no hay footer', async () => {
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(dialog()!.classList).toContain('s-md')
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

  it('los controles con display:none no cuentan: el único visible es el botón de cerrar', async () => {
    wrapper = modal({}, { default: '<div style="display:none"><input id="primero" /><button id="ultimo">ok</button></div>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    const close = document.body.querySelector<HTMLElement>('[aria-label="Cerrar ventana"]')!
    close.focus()
    expect(key(document, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(close)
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

  it.each([false, true])('el pie, el tamaño y el nombre del botón de cierre siguen el idioma (flotante %s)', async (floating) => {
    setLocale('en')
    wrapper = modal({ floating, size: 'sm' }, { footer: '<span id="pie">pie</span>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(dialog()!.classList).toContain('s-sm')
    expect(dialog()!.classList.contains('floating')).toBe(floating)
    expect(document.getElementById('pie')).not.toBeNull()
    expect(document.body.querySelector('[aria-label="Close window"]')).not.toBeNull()
    document.body.querySelector<HTMLElement>('.scrim')!.click()
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    setLocale('es')
  })

  it('flotante vuelve al centro al reabrirse', async () => {
    wrapper = modal({ floating: true })
    await wrapper.setProps({ modelValue: true })
    await settle()
    document.body.querySelector<HTMLElement>('.dh')!.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 25 }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    await wrapper.setProps({ modelValue: false })
    await settle()
    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(wrapper.findComponent(WindowFrame).props('offset')).toEqual({ x: 0, y: 0 })
  })

  it('sin flotante o sobre un botón la cabecera no arrastra', async () => {
    wrapper = modal()
    await wrapper.setProps({ modelValue: true })
    await settle()
    const head = document.body.querySelector<HTMLElement>('.dh')!
    head.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 }))
    await nextTick()
    expect(dialog()!.style.translate).toBe('')
    expect(head.classList.contains('grab')).toBe(false)
    wrapper.unmount()
    wrapper = modal({ floating: true })
    await wrapper.setProps({ modelValue: true })
    await settle()
    document.body
      .querySelector<HTMLElement>('[aria-label="Cerrar ventana"]')!
      .dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }))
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
    const vm = wrapper.findComponent(WindowFrame).vm as unknown as { $: { setupState: { onEnter: (el: Element) => void } } }
    const fake = { offsetWidth: 100, offsetHeight: 50, style: {} as Record<string, string>, querySelector: () => null } as unknown as HTMLElement
    vm.$.setupState.onEnter(fake)
    expect(fake.style.transformOrigin).toBe(`${300 - (window.innerWidth - 100) / 2}px ${200 - (window.innerHeight - 50) / 2}px`)
    vm.$.setupState.onEnter(dialog()!)
    expect(document.activeElement).toBe(document.getElementById('b'))
    wrapper.unmount()
    wrapper = modal({}, { default: '<button id="c">c</button>' })
    await wrapper.setProps({ modelValue: true })
    await settle()
    ;(wrapper.findComponent(WindowFrame).vm as unknown as typeof vm).$.setupState.onEnter(dialog()!)
    expect((document.activeElement as HTMLElement).tagName).toBe('BUTTON')
  })

  it('desmontar NebulaGlassMenu retira el escucha de clic fuera', async () => {
    const w = mount(NebulaGlassMenu, { attachTo: document.body })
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
    expect(remove.mock.calls.some((call) => call[0] === 'keydown')).toBe(true)
  })
})

describe('useWindowDrag con límites', () => {
  const drag = (from: [number, number], to: [number, number], box: { left: number; right: number; top: number }) => {
    const header = document.createElement('header')
    header.getBoundingClientRect = () => box as DOMRect
    let api!: ReturnType<typeof useWindowDrag>
    const host = mount(
      defineComponent({
        setup() {
          api = useWindowDrag()
          return () => h('div')
        },
      }),
    )
    api.drag({ clientX: from[0], clientY: from[1], currentTarget: header, target: header } as unknown as PointerEvent)
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: to[0], clientY: to[1] }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    host.unmount()
    return api.offset.value
  }
  const box = { left: 200, right: 600, top: 100 }

  it.each([
    [[0, 0], [30, 20], { x: 30, y: 20 }],
    [[0, 0], [-5000, -5000], { x: 48 - 600, y: -100 }],
    [[0, 0], [5000, 5000], { x: window.innerWidth - 48 - 200, y: window.innerHeight - 48 - 100 }],
  ] as const)('de %j a %j deja la cabecera alcanzable', (from, to, expected) => {
    expect(drag([...from], [...to], box)).toEqual(expected)
  })
})

describe('directivas sin escuchas huérfanas', () => {
  it('v-tooltip retira sus escuchas y cierra el aviso al desmontar', () => {
    vi.useFakeTimers()
    const store = createTooltipStore()
    const host = mount(defineComponent({ template: '<button v-tip="\'ayuda\'">x</button>' }), {
      global: { directives: { tip: store.directive } },
      attachTo: document.body,
    })
    const element = host.element as HTMLElement
    element.dispatchEvent(new Event('mouseenter'))
    vi.advanceTimersByTime(400)
    expect([store.tip.show, store.tip.text]).toEqual([true, 'ayuda'])
    host.unmount()
    expect(store.tip.show).toBe(false)
    element.dispatchEvent(new Event('mouseenter'))
    vi.advanceTimersByTime(400)
    expect(store.tip.show).toBe(false)
    vi.useRealTimers()
  })

  it('v-ctx deja de abrir el menú al desmontar', () => {
    const open = vi.fn()
    const host = mount(defineComponent({ template: '<div v-ctx="() => [{ label: 1 }]">x</div>' }), {
      global: { directives: { ctx: createCtxDirective(open) } },
    })
    const element = host.element as HTMLElement
    element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }))
    host.unmount()
    element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }))
    expect(open).toHaveBeenCalledTimes(1)
  })
})

describe('hosts con un almacén inyectado', () => {
  it('NebulaToastHost, NebulaGlassMenu y NebulaTooltipHost leen el suyo en lugar del global', async () => {
    const toastsStore = createToastsStore()
    const menuStore = createMenuStore()
    const tooltipStore = createTooltipStore()
    const host = mount(
      defineComponent({
        components: { NebulaToastHost, NebulaGlassMenu, NebulaTooltipHost },
        template: '<NebulaToastHost /><NebulaGlassMenu /><NebulaTooltipHost />',
      }),
      {
        global: { provide: { [NEBULA_TOASTS as symbol]: toastsStore, [NEBULA_MENU as symbol]: menuStore, [NEBULA_TOOLTIP as symbol]: tooltipStore } },
        attachTo: document.body,
      },
    )
    toastsStore.notify('info', 'aviso propio')
    menuStore.openMenu([{ label: 'opción propia' }], 1, 1)
    Object.assign(tooltipStore.tip, { show: true, text: 'pista propia' })
    await nextTick()
    await nextTick()
    for (const text of ['aviso propio', 'opción propia', 'pista propia']) expect(document.body.textContent).toContain(text)
    host.unmount()
  })
})

describe('useModalFocus', () => {
  const host = (open: ReturnType<typeof ref<boolean>>) => {
    const dialog = ref<HTMLElement>()
    return mount(
      defineComponent({
        setup() {
          useModalFocus(
            () => !!open.value,
            dialog,
            () => {
              open.value = false
            },
          )
          return () => h('div', [h('div', { ref: dialog }, [h('button', { id: 'dentro' }, 'x')]), h('button', { id: 'fuera' }, 'y')])
        },
      }),
      { attachTo: document.body },
    )
  }

  it.each([
    ['dentro', 'origen'],
    ['fuera', 'fuera'],
  ])('al cerrar con el foco %s del diálogo queda en %s', async (from, expected) => {
    const origin = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'origen' }))
    origin.focus()
    const open = ref(false)
    const wrapper = host(open)
    open.value = true
    await nextTick()
    document.getElementById(from)!.focus()
    open.value = false
    await nextTick()
    expect(document.activeElement?.id).toBe(expected)
    wrapper.unmount()
    origin.remove()
  })

  const above = (offset: number) => `calc(var(--z-layer-base) + ${offset})`

  it('reabrir por código una ventana inferior la deja por encima de todas', async () => {
    const open = [ref(false), ref(false), ref(false)]
    const levels: ((offset?: number) => string)[] = []
    const wrappers = open.map((flag) =>
      mount(
        defineComponent({
          setup() {
            const dialog = ref<HTMLElement>()
            levels.push(
              useModalFocus(
                () => flag.value,
                dialog,
                () => {
                  flag.value = false
                },
              ).zIndex,
            )
            return () => h('div', { ref: dialog })
          },
        }),
      ),
    )
    for (const flag of open) {
      flag.value = true
      await nextTick()
    }
    expect(levels.map((zIndex) => zIndex())).toEqual([0, 10, 20].map(above))
    open[1].value = false
    await nextTick()
    open[1].value = true
    await nextTick()
    expect(levels.map((zIndex) => zIndex())).toEqual([0, 30, 20].map(above))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(open.map((flag) => flag.value)).toEqual([true, false, true])
    wrappers.forEach((wrapper) => wrapper.unmount())
  })

  it('al desmontar abierto retira la escucha y devuelve el foco', async () => {
    const origin = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'origen' }))
    origin.focus()
    const open = ref(false)
    const wrapper = host(open)
    open.value = true
    await nextTick()
    document.getElementById('dentro')!.focus()
    wrapper.unmount()
    expect(document.activeElement).toBe(origin)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(open.value).toBe(true)
    origin.remove()
  })
})

describe('NebulaToastHost y v-tooltip, actualización y cierre', () => {
  it('pinta el texto opcional y el botón cierra su aviso', async () => {
    const store = createToastsStore()
    const host = mount(NebulaToastHost, { global: { provide: { [NEBULA_TOASTS as symbol]: store } }, attachTo: document.body })
    store.notify('info', 'con texto', 'detalle del aviso')
    store.notify('error', 'sin texto')
    await nextTick()
    expect(document.body.querySelector('.host')!.getAttribute('role')).toBe('region')
    const toasts = [...document.body.querySelectorAll<HTMLElement>('.toast')]
    expect(toasts.map((toast) => toast.querySelector('p')?.textContent)).toEqual(['detalle del aviso', undefined])
    expect(toasts.map((toast) => toast.querySelector<HTMLElement>('.timer')!.style.animationDuration)).toEqual(['5200ms', '5200ms'])
    toasts[0].querySelector('button')!.click()
    expect(store.toasts.map((toast) => toast.title)).toEqual(['sin texto'])
    host.unmount()
  })

  it('v-tooltip usa el texto actualizado e ignora elementos que no enlazó', async () => {
    vi.useFakeTimers()
    const store = createTooltipStore()
    const host = mount(defineComponent({ props: { text: { type: String, default: 'antes' } }, template: '<button v-tip="text">x</button>' }), {
      global: { directives: { tip: store.directive } },
      attachTo: document.body,
    })
    await host.setProps({ text: 'después' })
    host.element.dispatchEvent(new Event('focus'))
    vi.advanceTimersByTime(400)
    expect(store.tip.text).toBe('después')
    const stranger = document.createElement('button')
    const binding = { value: 'nada' } as never
    expect(() => {
      store.directive.updated!(stranger, binding, null as never, null as never)
      store.directive.unmounted!(stranger, binding, null as never, null as never)
    }).not.toThrow()
    expect(store.tip.show).toBe(true)
    host.unmount()
    vi.useRealTimers()
  })
})

describe('NebulaDialog montado abierto, apilado y con capas encima', () => {
  const visible = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent')
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', { configurable: true, get: () => document.body })
  })
  afterEach(() => {
    if (visible) Object.defineProperty(HTMLElement.prototype, 'offsetParent', visible)
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetParent
  })
  const open = (title: string, slot = '<input /><button>ok</button>') =>
    mount(NebulaDialog, { props: { modelValue: true, title }, slots: { default: slot }, attachTo: document.body })
  const dialog = (title: string) => document.body.querySelector<HTMLElement>(`[role=dialog][aria-label="${title}"]`)!

  it('montado abierto atiende Escape', async () => {
    const modal = open('Inicial')
    await settle()
    key(document, 'Escape')
    expect(modal.emitted('update:modelValue')).toEqual([[false]])
  })

  it('de dos modales apilados solo actúa el superior y queda por encima', async () => {
    const lower = open('Abajo')
    const upper = open('Arriba')
    await settle()
    key(document, 'Escape')
    expect(upper.emitted('update:modelValue')).toEqual([[false]])
    expect(lower.emitted('update:modelValue')).toBeUndefined()
    const layer = (title: string) => dialog(title).closest<HTMLElement>('.layer')!.style.zIndex
    expect(layer('Arriba')).not.toBe(layer('Abajo'))
    await upper.setProps({ modelValue: false })
    key(document, 'Escape')
    expect(lower.emitted('update:modelValue')).toEqual([[false]])
  })

  it('cede el Escape que una capa de encima ya atendió', async () => {
    const modal = open('Con capa')
    await modal.setProps({ modelValue: false })
    await modal.setProps({ modelValue: true })
    await settle()
    const layer = document.body.appendChild(document.createElement('div'))
    layer.addEventListener('keydown', (event) => event.preventDefault())
    key(layer, 'Escape')
    expect(modal.emitted('update:modelValue')).toBeUndefined()
  })

  it('el diálogo recibe el foco del hueco y el Tab desde él o desde el body no sale', async () => {
    const outside = document.body.appendChild(document.createElement('button'))
    open('Trampa')
    await settle()
    const box = dialog('Trampa')
    expect(box.getAttribute('tabindex')).toBe('-1')
    const stops = [...box.querySelectorAll<HTMLElement>('button,input')]
    box.focus()
    expect(key(box, 'Tab', { shiftKey: true }).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(stops.at(-1))
    ;(document.activeElement as HTMLElement).blur()
    expect(key(document.body, 'Tab', { shiftKey: true }).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(stops.at(-1))
    ;(document.activeElement as HTMLElement).blur()
    expect(key(document.body, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(stops[0])
    expect(outside).not.toBe(document.activeElement)
  })
})

describe('useWindowDrag al encoger la ventana', () => {
  it('reacota la ventana arrastrada y retira la escucha al desmontar', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1440)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(900)
    let api!: ReturnType<typeof useWindowDrag>
    const host = mount(
      defineComponent({
        setup() {
          api = useWindowDrag()
          return () => h('div')
        },
      }),
    )
    const header = document.body.appendChild(document.createElement('header'))
    header.getBoundingClientRect = () => ({ left: 400 + api.offset.value.x, right: 1000 + api.offset.value.x, top: 100 + api.offset.value.y }) as DOMRect
    api.drag({ clientX: 0, clientY: 0, currentTarget: header, target: header } as unknown as PointerEvent)
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 900, clientY: 700 }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    expect(api.offset.value).toEqual({ x: 900, y: 700 })
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(800)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(600)
    window.dispatchEvent(new Event('resize'))
    expect(api.offset.value).toEqual({ x: 800 - 48 - 400, y: 600 - 48 - 100 })
    const remove = vi.spyOn(window, 'removeEventListener')
    host.unmount()
    expect(remove.mock.calls.some((call) => call[0] === 'resize')).toBe(true)
  })
})

describe('NebulaGlassMenu en vuelo', () => {
  it('reabrir con el menú abierto lo recoloca', async () => {
    mount(NebulaGlassMenu, { attachTo: document.body, global: { stubs: { transition: true } } })
    openMenu([{ label: 'A' }], 20, 30)
    await settle()
    openMenu([{ label: 'A' }], 200, 300)
    await settle()
    const element = document.body.querySelector<HTMLElement>('[role=menu]')!
    expect([element.style.left, element.style.top]).toEqual(['200px', '300px'])
  })

  it('desmontar antes de colocarse no lanza ni deja la escucha de clic fuera', async () => {
    const errors: unknown[] = []
    const add = vi.spyOn(document, 'addEventListener')
    const host = mount(NebulaGlassMenu, { attachTo: document.body, global: { config: { errorHandler: (error) => errors.push(error) } } })
    openMenu([{ label: 'A' }], 20, 30)
    await nextTick()
    host.unmount()
    await settle()
    expect(errors).toEqual([])
    expect(add.mock.calls.filter((call) => call[0] === 'pointerdown')).toEqual([])
  })

  it('cerrar antes de colocarse no lanza', async () => {
    const errors: unknown[] = []
    mount(NebulaGlassMenu, { attachTo: document.body, global: { config: { errorHandler: (error) => errors.push(error) }, stubs: { transition: false } } })
    openMenu([{ label: 'A' }], 20, 30)
    await Promise.resolve()
    closeMenu()
    await settle()
    expect(errors).toEqual([])
  })
})

describe('escala de capas', () => {
  const tokens = readFileSync(resolve(__dirname, '../../tokens/css/tokens.css'), 'utf8')
  const level = (name: string): number => {
    const value = tokens.match(new RegExp(`--z-${name}:\\s*([^;]+);`))![1]
    const [, alias, plus] = value.match(/var\(--z-([a-z-]+)\)(?:\s*\+\s*(\d+))?/) ?? []
    return alias ? level(alias) + Number(plus ?? 0) : Number(value)
  }

  it('barras, capas, avisos y tooltips quedan en ese orden', () => {
    const order = ['sticky', 'dropdown', 'bar', 'layer-base', 'toast', 'tooltip'].map(level)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(order.every((value) => Number.isFinite(value))).toBe(true)
  })

  it('los nombres publicados siguen resolviendo a su nivel', () => {
    expect([level('modal'), level('form-actions'), level('pinned')]).toEqual([level('layer-base'), level('bar'), level('toast')])
    expect(level('tooltip')).toBe(level('toast') + 1)
  })
})
