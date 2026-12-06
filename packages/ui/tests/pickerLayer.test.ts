import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { placePopover, usePickerLayer } from '../src/utils/pickerLayer'

const VIEW = { width: 1000, height: 800 }

describe('placePopover', () => {
  it('abre debajo del campo cuando hay espacio', () => {
    const place = placePopover({ left: 100, top: 100, bottom: 144 }, 300, VIEW)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(152)
    expect(place.x).toBe(100)
  })

  it('con el campo al pie de la ventana abre hacia arriba', () => {
    const place = placePopover({ left: 100, top: 700, bottom: 744 }, 300, VIEW)
    expect(place.flip).toBe(true)
    expect(place.y).toBe(700 - 8 - 300)
  })

  it('si no cabe arriba ni abajo se acota a la ventana', () => {
    const place = placePopover({ left: 100, top: 20, bottom: 64 }, 900, VIEW)
    expect(place.y).toBeGreaterThanOrEqual(8)
    expect(place.maxHeight).toBe(784)
  })

  it('no se sale por la derecha ni por la izquierda', () => {
    expect(placePopover({ left: 900, top: 10, bottom: 50 }, 100, VIEW).x).toBe(1000 - 332 - 8)
    expect(placePopover({ left: -50, top: 10, bottom: 50 }, 100, VIEW).x).toBe(8)
  })

  it('en pantallas estrechas el ancho se limita', () => {
    expect(placePopover({ left: 0, top: 10, bottom: 50 }, 100, { width: 320, height: 800 }).width).toBe(304)
  })

  it('respeta un ancho preferido menor', () => {
    expect(placePopover({ left: 0, top: 10, bottom: 50 }, 100, VIEW, 240).width).toBe(240)
  })

  it('sin voltear la superficie baja hasta el límite inferior de la ventana', () => {
    const place = placePopover({ left: 0, top: 100, bottom: 140 }, 700, VIEW)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(92)
  })

  it('justo en el límite inferior no se voltea', () => {
    const place = placePopover({ left: 0, top: 450, bottom: 484 }, 300, VIEW)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(492)
  })

  it('con el mismo espacio arriba que abajo no se voltea', () => {
    const place = placePopover({ left: 0, top: 300, bottom: 500 }, 300, VIEW)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(492)
  })

  it('con más espacio arriba que abajo y sin caber abajo se voltea', () => {
    expect(placePopover({ left: 0, top: 500, bottom: 540 }, 400, VIEW).flip).toBe(true)
    expect(placePopover({ left: 0, top: 100, bottom: 140 }, 700, VIEW).flip).toBe(false)
  })
})

describe('usePickerLayer', () => {
  let cleanup: (() => void) | undefined
  afterEach(() => {
    cleanup?.()
    vi.restoreAllMocks()
  })

  function host(preferredWidth?: number) {
    const exposed: { layer?: ReturnType<typeof usePickerLayer> } = {}
    const Host = defineComponent({
      setup() {
        const anchor = ref<HTMLElement | null>(null)
        const pop = ref<HTMLElement | null>(null)
        exposed.layer = usePickerLayer(anchor, pop, preferredWidth)
        return () =>
          h('div', [
            h('button', { ref: anchor, id: 'anchor' }, 'abrir'),
            h('button', { id: 'outside' }, 'fuera'),
            exposed.layer!.open.value ? h('div', { ref: pop, id: 'pop', tabindex: -1 }, [h('button', { id: 'inside' }, 'dentro'), h('div', { id: 'list', style: 'overflow:auto' })]) : null,
          ])
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    cleanup = () => wrapper.unmount()
    return { wrapper, layer: exposed.layer! }
  }
  const anchor = () => document.getElementById('anchor') as HTMLButtonElement

  it('antes de abrir la posición es la inicial y calcular con la capa cerrada no hace nada', async () => {
    const { layer } = host()
    expect(layer.placement.value).toEqual({ x: 0, y: 0, width: 332, maxHeight: 0, flip: false })
    await expect(layer.place()).resolves.toBeUndefined()
    expect(layer.placement.value.maxHeight).toBe(window.innerHeight - 16)
    expect(layer.placement.value.flip).toBe(false)
  })

  it('el ancho preferido se limita a la ventana y el alto máximo deja márgenes', async () => {
    const { layer } = host(5000)
    await layer.show()
    await nextTick()
    expect(layer.placement.value.width).toBe(window.innerWidth - 16)
    expect(layer.placement.value.maxHeight).toBe(window.innerHeight - 16)
  })

  it('el clic fuera se detecta en la fase de captura aunque otro elemento detenga la propagación', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const outside = document.getElementById('outside')!
    outside.addEventListener('pointerdown', (event) => event.stopPropagation())
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(layer.open.value).toBe(false)
  })

  it('los escuchas globales se registran y se retiran con la misma fase de captura', async () => {
    const { layer } = host()
    const addWindow = vi.spyOn(window, 'addEventListener')
    const addDocument = vi.spyOn(document, 'addEventListener')
    const removeDocument = vi.spyOn(document, 'removeEventListener')
    await layer.show()
    await nextTick()
    expect(addWindow).toHaveBeenCalledWith('resize', expect.any(Function))
    expect(addDocument).toHaveBeenCalledWith('pointerdown', expect.any(Function), true)
    expect(addDocument).toHaveBeenCalledWith('scroll', expect.any(Function), true)
    layer.hide(false)
    expect(removeDocument).toHaveBeenCalledWith('pointerdown', expect.any(Function), true)
    expect(removeDocument).toHaveBeenCalledWith('scroll', expect.any(Function), true)
  })

  it('cambiar el tamaño de la ventana reposiciona', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const rect = vi.spyOn(anchor(), 'getBoundingClientRect')
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    await nextTick()
    expect(rect).toHaveBeenCalled()
  })

  it('al abrir enfoca la superficie', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    expect(layer.open.value).toBe(true)
    expect(document.activeElement).toBe(document.getElementById('pop'))
  })

  it('un clic dentro o sobre el ancla no cierra y uno fuera cierra sin tocar el foco del ancla', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    document.getElementById('inside')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    anchor().dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(layer.open.value).toBe(true)
    document.getElementById('outside')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(layer.open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('cerrar devuelve el foco al ancla por defecto y no con refocus en falso', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    layer.hide()
    expect(layer.open.value).toBe(false)
    expect(focus).toHaveBeenCalledTimes(1)
    await layer.show()
    await nextTick()
    layer.hide(false)
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('cerrar sin abrir no hace nada ni toca el foco', () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    layer.hide()
    expect(layer.open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('al cerrar se retiran los tres escuchas globales y el de salida de foco', async () => {
    const { layer } = host()
    const removeDocument = vi.spyOn(document, 'removeEventListener')
    const removeWindow = vi.spyOn(window, 'removeEventListener')
    await layer.show()
    await nextTick()
    const pop = document.getElementById('pop')!
    const removePop = vi.spyOn(pop, 'removeEventListener')
    layer.hide(false)
    expect(removeDocument.mock.calls.map((call) => call[0])).toEqual(expect.arrayContaining(['pointerdown', 'scroll']))
    expect(removeWindow.mock.calls.map((call) => call[0])).toContain('resize')
    expect(removePop.mock.calls.map((call) => call[0])).toContain('focusout')
  })

  it('al desmontar con la capa abierta se retiran los escuchas', async () => {
    const { wrapper, layer } = host()
    const removeDocument = vi.spyOn(document, 'removeEventListener')
    const removeWindow = vi.spyOn(window, 'removeEventListener')
    await layer.show()
    wrapper.unmount()
    cleanup = undefined
    expect(removeDocument.mock.calls.map((call) => call[0])).toEqual(expect.arrayContaining(['pointerdown', 'scroll']))
    expect(removeWindow.mock.calls.map((call) => call[0])).toContain('resize')
  })

  it('al abrir calcula la posición y voltea con el ancla al pie', async () => {
    const { layer } = host()
    anchor().getBoundingClientRect = () => ({ left: 10, top: window.innerHeight - 50, bottom: window.innerHeight - 10, right: 100, width: 90, height: 40, x: 10, y: 0, toJSON: () => ({}) })
    await layer.show()
    await nextTick()
    Object.defineProperty(document.getElementById('pop')!, 'offsetHeight', { configurable: true, value: 300 })
    await layer.place()
    expect(layer.placement.value.flip).toBe(true)
    expect(layer.placement.value.y).toBe(window.innerHeight - 50 - 8 - 300)
  })

  it('el scroll fuera de la superficie reposiciona y el scroll interno no', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const rect = vi.spyOn(anchor(), 'getBoundingClientRect')
    document.getElementById('list')!.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(rect).not.toHaveBeenCalled()
    document.getElementById('outside')!.dispatchEvent(new Event('scroll'))
    await nextTick()
    await nextTick()
    expect(rect).toHaveBeenCalled()
  })

  it('el scroll interno tampoco reposiciona cuando sucede en la propia superficie', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const rect = vi.spyOn(anchor(), 'getBoundingClientRect')
    document.getElementById('pop')!.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(rect).not.toHaveBeenCalled()
  })

  it('al salir el foco hacia fuera con Tab cierra sin devolver el foco', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    document.getElementById('pop')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('outside') }))
    expect(layer.open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('el foco que se mueve dentro de la superficie o se pierde sin destino no cierra', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const pop = document.getElementById('pop')!
    pop.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('inside') }))
    expect(layer.open.value).toBe(true)
    pop.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(layer.open.value).toBe(true)
  })

  it('si el foco cae en el documento al pasar el último elemento cierra y lo deja en el campo', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    ;(document.activeElement as HTMLElement).blur()
    document.getElementById('pop')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    expect(layer.open.value).toBe(true)
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(layer.open.value).toBe(false)
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('si el foco sigue dentro tras un focusout sin destino no cierra', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    document.getElementById('inside')!.focus()
    document.getElementById('pop')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(layer.open.value).toBe(true)
  })

  it('cerrar antes de que venza la espera cancela el cierre diferido', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    ;(document.activeElement as HTMLElement).blur()
    document.getElementById('pop')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    layer.hide(false)
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(focus).not.toHaveBeenCalled()
  })

  it('si el foco sale con Tab hacia otro elemento cierra y devuelve el foco al campo', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    const pop = document.getElementById('pop')!
    pop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    pop.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('outside') }))
    expect(layer.open.value).toBe(false)
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('si el foco sale sin haber pulsado Tab no se le quita al destino', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    const pop = document.getElementById('pop')!
    pop.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    pop.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('outside') }))
    expect(layer.open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('al cerrar se retira el escucha de teclado', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    const remove = vi.spyOn(document.getElementById('pop')!, 'removeEventListener')
    layer.hide(false)
    expect(remove.mock.calls.map((call) => call[0])).toContain('keydown')
  })

  it('un clic en el ancla con la superficie abierta no la cierra por el foco, así el clic puede alternarla', async () => {
    const { layer } = host()
    await layer.show()
    await nextTick()
    document.getElementById('pop')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: anchor() }))
    expect(layer.open.value).toBe(true)
    layer.hide()
    expect(layer.open.value).toBe(false)
  })

  it('Shift+Tab hacia el ancla sí cierra sin volver a enfocarla', async () => {
    const { layer } = host()
    const focus = vi.spyOn(anchor(), 'focus')
    await layer.show()
    await nextTick()
    const pop = document.getElementById('pop')!
    pop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    pop.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: anchor() }))
    expect(layer.open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('abrir con la capa ya abierta no duplica escuchas ni vuelve a enfocar', async () => {
    const { layer } = host()
    const addDocument = vi.spyOn(document, 'addEventListener')
    const addWindow = vi.spyOn(window, 'addEventListener')
    await layer.show()
    await nextTick()
    ;(document.getElementById('inside') as HTMLElement).focus()
    const before = addDocument.mock.calls.length + addWindow.mock.calls.length
    await layer.show()
    expect(addDocument.mock.calls.length + addWindow.mock.calls.length).toBe(before)
    expect(document.activeElement).toBe(document.getElementById('inside'))
    layer.hide(false)
    document.getElementById('outside')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(layer.open.value).toBe(false)
  })

  it('un clic en el contenedor del campo, fuera del ancla, tampoco cierra por clic fuera ni por foco', async () => {
    const exposed: { layer?: ReturnType<typeof usePickerLayer> } = {}
    const Host = defineComponent({
      setup() {
        const anchorRef = ref<HTMLElement | null>(null)
        const popRef = ref<HTMLElement | null>(null)
        const fieldRef = ref<HTMLElement | null>(null)
        exposed.layer = usePickerLayer(anchorRef, popRef, undefined, fieldRef)
        return () =>
          h('div', [
            h('div', { ref: fieldRef, id: 'box' }, [h('input', { ref: anchorRef, id: 'input' }), h('button', { id: 'toggle' }, 'abrir')]),
            exposed.layer!.open.value ? h('div', { ref: popRef, id: 'pop2', tabindex: -1 }) : null,
          ])
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    cleanup = () => wrapper.unmount()
    await exposed.layer!.show()
    await nextTick()
    document.getElementById('toggle')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(exposed.layer!.open.value).toBe(true)
    document.getElementById('pop2')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('toggle') }))
    expect(exposed.layer!.open.value).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(exposed.layer!.open.value).toBe(false)
  })
})
