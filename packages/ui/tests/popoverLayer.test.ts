import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { outsidePress, placeAtPoint, placeBeside, usePopoverLayer } from '../src/utils/popoverLayer'
import { closeTop, resetLayers } from '../src/utils/layers'

const VIEW = { width: 1000, height: 800 }

describe('placeAtPoint con disparador', () => {
  const size = { width: 220, height: 300 }

  it('abre debajo cuando cabe', () => {
    expect(placeAtPoint({ x: 10, y: 144, anchorTop: 100 }, size, VIEW)).toEqual({ x: 12, y: 144, maxHeight: 800 - 12 - 144 })
  })

  it('sin sitio debajo termina encima del disparador, sin cubrirlo', () => {
    const place = placeAtPoint({ x: 10, y: 764, anchorTop: 720 }, size, VIEW)
    expect(place.y + size.height).toBeLessThanOrEqual(720)
  })

  it('sin sitio a ningún lado limita el alto al lado mayor', () => {
    expect(placeAtPoint({ x: 10, y: 244, anchorTop: 200 }, { width: 220, height: 700 }, VIEW)).toMatchObject({ y: 244, maxHeight: 544 })
    expect(placeAtPoint({ x: 10, y: 644, anchorTop: 600 }, { width: 220, height: 700 }, VIEW)).toMatchObject({ y: 12, maxHeight: 584 })
  })
})

describe('placeBeside alineado a la derecha', () => {
  it('pega el borde derecho al del disparador sin salirse de la ventana', () => {
    expect(placeBeside({ left: 900, right: 940, top: 10, bottom: 50 }, 100, VIEW, 400, true).x).toBe(540)
    expect(placeBeside({ left: 10, right: 50, top: 10, bottom: 50 }, 100, VIEW, 400, true).x).toBe(8)
  })
})

describe('usePopoverLayer', () => {
  let cleanup: (() => void) | undefined
  afterEach(() => {
    cleanup?.()
    vi.restoreAllMocks()
  })

  function host(preferredWidth?: number) {
    const exposed: { layer?: ReturnType<typeof usePopoverLayer> } = {}
    const Host = defineComponent({
      setup() {
        const anchor = ref<HTMLElement | null>(null)
        const pop = ref<HTMLElement | null>(null)
        exposed.layer = usePopoverLayer(anchor, pop, preferredWidth)
        return () =>
          h('div', [
            h('button', { ref: anchor, id: 'anchor' }, 'abrir'),
            h('button', { id: 'outside' }, 'fuera'),
            exposed.layer!.open.value
              ? h('div', { ref: pop, id: 'pop', tabindex: -1 }, [h('button', { id: 'inside' }, 'dentro'), h('div', { id: 'list', style: 'overflow:auto' })])
              : null,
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
    anchor().getBoundingClientRect = () => ({
      left: 10,
      top: window.innerHeight - 50,
      bottom: window.innerHeight - 10,
      right: 100,
      width: 90,
      height: 40,
      x: 10,
      y: 0,
      toJSON: () => ({}),
    })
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
    const exposed: { layer?: ReturnType<typeof usePopoverLayer> } = {}
    const Host = defineComponent({
      setup() {
        const anchorRef = ref<HTMLElement | null>(null)
        const popRef = ref<HTMLElement | null>(null)
        const fieldRef = ref<HTMLElement | null>(null)
        exposed.layer = usePopoverLayer(anchorRef, popRef, undefined, { field: fieldRef })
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

describe('usePopoverLayer sin tomar el foco', () => {
  let cleanup: (() => void) | undefined
  afterEach(() => {
    cleanup?.()
    vi.restoreAllMocks()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  function field(width: number | (() => number) = 200) {
    const exposed: { layer?: ReturnType<typeof usePopoverLayer> } = {}
    const Host = defineComponent({
      setup() {
        const anchor = ref<HTMLElement | null>(null)
        const pop = ref<HTMLElement | null>(null)
        exposed.layer = usePopoverLayer(anchor, pop, width, { takeFocus: false })
        return () =>
          h('div', [
            h('div', { ref: anchor, id: 'box' }, [h('input', { id: 'text' }), h('button', { id: 'inner' }, 'x')]),
            h('button', { id: 'outside' }, 'fuera'),
            exposed.layer!.open.value ? h('div', { ref: pop, id: 'pop', tabindex: -1 }, [h('button', { id: 'inside' }, 'dentro')]) : null,
          ])
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    cleanup = () => wrapper.unmount()
    return exposed.layer!
  }
  const out = (relatedTarget: Element | null) => document.getElementById('text')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget }))

  it('al abrir no mueve el foco a la superficie', async () => {
    const layer = field()
    document.getElementById('text')!.focus()
    await layer.show()
    await nextTick()
    expect(document.activeElement).toBe(document.getElementById('text'))
  })

  it('el ancho puede ser una función y se acota a la ventana', async () => {
    const layer = field(() => 150)
    expect(layer.placement.value.width).toBe(150)
    await layer.show()
    await nextTick()
    expect(layer.placement.value.width).toBe(150)
    cleanup?.()
    const wide = field(() => 99999)
    await wide.show()
    await nextTick()
    expect(wide.placement.value.width).toBe(window.innerWidth - 16)
  })

  it('el foco que sale hacia otro elemento cierra sin devolver el foco', async () => {
    const layer = field()
    await layer.show()
    await nextTick()
    out(document.getElementById('outside'))
    expect(layer.open.value).toBe(false)
  })

  it('el foco que pasa a un hijo del ancla o a la superficie no cierra', async () => {
    const layer = field()
    await layer.show()
    await nextTick()
    out(document.getElementById('inner'))
    expect(layer.open.value).toBe(true)
    out(document.getElementById('inside'))
    expect(layer.open.value).toBe(true)
  })

  it('el foco sin destino cierra solo si el foco real salió', async () => {
    vi.useFakeTimers()
    const layer = field()
    await layer.show()
    await nextTick()
    document.getElementById('text')!.focus()
    out(null)
    vi.advanceTimersByTime(1)
    expect(layer.open.value).toBe(true)
    ;(document.activeElement as HTMLElement).blur()
    out(null)
    vi.advanceTimersByTime(1)
    expect(layer.open.value).toBe(false)
  })

  it('el foco sin destino con el foco en la superficie no cierra', async () => {
    vi.useFakeTimers()
    const layer = field()
    await layer.show()
    await nextTick()
    document.getElementById('inside')!.focus()
    out(null)
    vi.advanceTimersByTime(1)
    expect(layer.open.value).toBe(true)
  })

  it('cerrar retira el escucha de salida del ancla', async () => {
    const layer = field()
    await layer.show()
    await nextTick()
    const remove = vi.spyOn(document.getElementById('box')!, 'removeEventListener')
    layer.hide(false)
    expect(remove.mock.calls.map((call) => call[0])).toContain('focusout')
    layer.show()
    await nextTick()
    out(document.getElementById('outside'))
    expect(layer.open.value).toBe(false)
  })
})

describe('placeBeside', () => {
  const VIEW = { width: 1000, height: 800 }

  it('con espacio abajo se coloca debajo y su alto máximo es el espacio inferior', () => {
    const place = placeBeside({ left: 100, top: 100, bottom: 144 }, 300, VIEW)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(152)
    expect(place.maxHeight).toBe(800 - 144 - 16)
  })

  it('si no cabe abajo y arriba hay más espacio se voltea pegada al campo sin taparlo', () => {
    const place = placeBeside({ left: 100, top: 600, bottom: 644 }, 400, VIEW)
    expect(place.flip).toBe(true)
    expect(place.maxHeight).toBe(584)
    expect(place.y).toBe(600 - 8 - 400)
  })

  it('en una ventana baja se queda en el lado con más espacio y el alto se acota', () => {
    const place = placeBeside({ left: 0, top: 60, bottom: 104 }, 300, { width: 1280, height: 200 })
    expect(place.flip).toBe(false)
    expect(place.maxHeight).toBe(80)
    expect(place.y).toBe(112)
    expect(place.y + Math.min(300, place.maxHeight)).toBeLessThanOrEqual(200 - 8)
  })

  it('volteada en una ventana baja termina justo encima del campo', () => {
    const place = placeBeside({ left: 0, top: 150, bottom: 194 }, 300, { width: 1280, height: 200 })
    expect(place.flip).toBe(true)
    expect(place.maxHeight).toBe(134)
    expect(place.y).toBe(150 - 8 - 134)
  })

  it('con el mismo espacio arriba y abajo no se voltea', () => {
    expect(placeBeside({ left: 0, top: 300, bottom: 500 }, 400, VIEW).flip).toBe(false)
  })

  it('sin espacio en ningún lado garantiza una opción y no se sale de la ventana', () => {
    const place = placeBeside({ left: 0, top: 0, bottom: 800 }, 100, VIEW)
    expect(place.maxHeight).toBe(60)
    expect(place.tight).toBe(true)
    expect(place.y + 60).toBeLessThanOrEqual(800)
  })

  it('N1: con el campo de MultiSelect a 1280x200 cabe una opción sin tapar el campo', () => {
    const place = placeBeside({ left: 0, top: 51.5, bottom: 139.5 }, 300, { width: 1280, height: 200 })
    expect(place.tight).toBe(true)
    expect(place.flip).toBe(false)
    expect(place.y).toBe(139.5)
    expect(place.maxHeight).toBe(60.5)
    expect(place.y + place.maxHeight).toBeLessThanOrEqual(200)
  })

  it('apretado y con más sitio arriba se pega por encima del campo', () => {
    const place = placeBeside({ left: 0, top: 65, bottom: 160 }, 300, { width: 1280, height: 200 })
    expect(place.flip).toBe(true)
    expect(place.maxHeight).toBe(65)
    expect(place.y).toBe(0)
  })

  it('cuando no cabe ni una opción a ningún lado se solapa lo mínimo dentro de la ventana', () => {
    const place = placeBeside({ left: 0, top: 50, bottom: 155 }, 300, { width: 1280, height: 200 })
    expect(place.maxHeight).toBe(60)
    expect(place.y).toBeGreaterThanOrEqual(0)
    expect(place.y + 60).toBeLessThanOrEqual(200)
  })

  it('con 68 px libres no está apretado y conserva la separación', () => {
    const place = placeBeside({ left: 0, top: 10, bottom: 116 }, 300, { width: 1280, height: 200 })
    expect(place.tight).toBe(false)
    expect(place.maxHeight).toBe(68)
    expect(place.y).toBe(124)
  })

  it('no se sale por los lados', () => {
    expect(placeBeside({ left: 950, top: 10, bottom: 50 }, 10, VIEW, 300).x).toBe(1000 - 300 - 8)
    expect(placeBeside({ left: -40, top: 10, bottom: 50 }, 10, VIEW, 300).x).toBe(8)
  })
})

describe('usePopoverLayer hace sitio cuando ningún lado admite una opción', () => {
  it.each([
    ['en el centro de una ventana baja', { top: 55, bottom: 145 }, 1],
    ['con sitio debajo', { top: 10, bottom: 60 }, 0],
    ['cuando el campo más la opción no caben en la ventana', { top: 20, bottom: 180 }, 0],
  ])('%s desplaza el campo %s', async (_case, box, calls) => {
    const height = window.innerHeight
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 200 })
    const anchor = document.createElement('button')
    anchor.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100, height: box.bottom - box.top, ...box }) as DOMRect
    anchor.scrollIntoView = vi.fn()
    let layer!: ReturnType<typeof usePopoverLayer>
    const host = mount(
      defineComponent({
        setup() {
          const pop = ref<HTMLElement | null>(null)
          layer = usePopoverLayer(ref(anchor), pop, 100, { takeFocus: false })
          return () => h('div', { ref: pop })
        },
      }),
    )
    await layer.show()
    expect(anchor.scrollIntoView).toHaveBeenCalledTimes(calls)
    host.unmount()
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
  })
})

describe('usePopoverLayer nunca cubre su campo', () => {
  afterEach(() => vi.unstubAllGlobals())

  async function opened(box: { top: number; bottom: number }, height: () => number) {
    vi.stubGlobal('innerHeight', 600)
    let resized: () => void = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback
        }
        observe(): void {}
        disconnect(): void {}
      },
    )
    const anchor = document.createElement('button')
    anchor.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100, ...box }) as DOMRect
    let layer!: ReturnType<typeof usePopoverLayer>
    const pop = ref<HTMLElement | null>(null)
    const view = mount(
      defineComponent({
        setup() {
          layer = usePopoverLayer(ref(anchor), pop, 100, { takeFocus: false })
          return () => (layer.open.value ? h('div', { ref: pop }) : null)
        },
      }),
      { attachTo: document.body },
    )
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(height)
    await layer.show()
    await flushPromises()
    const done = () => {
      view.unmount()
      vi.restoreAllMocks()
    }
    return { layer, pop: () => pop.value!, resized: () => resized(), done }
  }

  it.each([
    [{ top: 240, bottom: 284 }, false],
    [{ top: 320, bottom: 364 }, true],
  ])('sin sitio a ningún lado se recorta al lado mayor (%o)', async (box, flip) => {
    const { layer, done } = await opened(box, () => 450)
    const { y, maxHeight, flip: flipped } = layer.placement.value
    expect(flipped).toBe(flip)
    expect(flip ? y + maxHeight <= box.top : y >= box.bottom).toBe(true)
    expect(maxHeight).toBe(flip ? box.top - 16 : 600 - box.bottom - 16)
    done()
  })

  it('recolocar no pierde el desplazamiento interno', async () => {
    const { layer, pop, done } = await opened({ top: 240, bottom: 284 }, () => 450)
    pop().scrollTop = 80
    const assigned: number[] = []
    Object.defineProperty(pop(), 'scrollTop', { configurable: true, get: () => 80, set: (value: number) => assigned.push(value) })
    await layer.place()
    await flushPromises()
    expect(assigned).toEqual([80])
    done()
  })

  it('si crece abierta por encima se recoloca para no bajar sobre el campo', async () => {
    let height = 200
    const { layer, resized, done } = await opened({ top: 500, bottom: 544 }, () => height)
    expect(layer.placement.value.y).toBe(500 - 8 - 200)
    height = 300
    resized()
    await flushPromises()
    expect(layer.placement.value.y).toBe(500 - 8 - 300)
    done()
  })
})

describe('placeAtPoint', () => {
  const SIZE = { width: 200, height: 300 }

  it.each([
    ['con espacio', { x: 100, y: 100 }, false, { x: 100, y: 100 }],
    ['alineado a la derecha', { x: 500, y: 100 }, true, { x: 300, y: 100 }],
    ['pegado al borde izquierdo', { x: 0, y: 0 }, false, { x: 12, y: 0 }],
    ['pegado al borde derecho', { x: 990, y: 100 }, false, { x: 788, y: 100 }],
    ['al pie abre hacia arriba', { x: 100, y: 700 }, false, { x: 100, y: 400 }],
    ['volteado sin caber arriba', { x: 100, y: 900 }, false, { x: 100, y: 488 }],
  ])('%s', (_case, point, alignRight, expected) => {
    expect(placeAtPoint(point, SIZE, VIEW, alignRight)).toEqual(expected)
  })

  it('más alto que la ventana queda al margen superior', () => {
    expect(placeAtPoint({ x: 100, y: 500 }, { width: 200, height: 900 }, VIEW).y).toBe(12)
  })
})

describe('outsidePress', () => {
  it('descarta solo al pulsar fuera y mientras escucha', () => {
    const own = document.body.appendChild(document.createElement('div'))
    const other = document.body.appendChild(document.createElement('div'))
    const dismiss = vi.fn()
    const press = outsidePress((node) => own.contains(node), dismiss)
    const down = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    down(other)
    expect(dismiss).not.toHaveBeenCalled()
    press.listen()
    down(own)
    expect(dismiss).not.toHaveBeenCalled()
    down(other)
    expect(dismiss).toHaveBeenCalledTimes(1)
    press.unlisten()
    down(other)
    expect(dismiss).toHaveBeenCalledTimes(1)
    own.remove()
    other.remove()
  })
})

describe('usePopoverLayer en el servicio de capas', () => {
  function mountLayer() {
    let layer!: ReturnType<typeof usePopoverLayer>
    const view = mount(
      defineComponent({
        setup() {
          const anchor = ref<HTMLElement | null>(null)
          layer = usePopoverLayer(anchor, ref(null))
          return () => h('button', { ref: anchor }, 'abrir')
        },
      }),
      { attachTo: document.body },
    )
    return { view, layer }
  }

  it('se registra al abrir, se cierra con closeTop devolviendo el foco y toma su nivel', async () => {
    resetLayers()
    const first = mountLayer()
    const second = mountLayer()
    await first.layer.show()
    await second.layer.show()
    expect([first.layer.zIndex(1), second.layer.zIndex(1)]).toEqual(['calc(var(--z-layer-base) + 1)', 'calc(var(--z-layer-base) + 11)'])
    expect(closeTop()).toBe(true)
    expect(second.layer.open.value).toBe(false)
    expect(document.activeElement).toBe(second.view.element)
    expect(closeTop()).toBe(true)
    expect(closeTop()).toBe(false)
    first.view.unmount()
    second.view.unmount()
  })
})
