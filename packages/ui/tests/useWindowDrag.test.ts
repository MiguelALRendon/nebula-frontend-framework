import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { useWindowDrag } from '../src/utils/useWindowDrag'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

const width = window.innerWidth
const height = window.innerHeight

function setup() {
  let api!: ReturnType<typeof useWindowDrag>
  const box = { left: 100, right: 300, top: 100 }
  const wrapper = mount(
    defineComponent({
      setup() {
        api = useWindowDrag()
        return () => h('header', { onPointerdown: api.drag }, [h('button', 'cerrar'), h('h3', 'título')])
      },
    }),
    { attachTo: document.body },
  )
  const header = wrapper.element as HTMLElement
  header.getBoundingClientRect = () => ({ ...box }) as DOMRect
  const pointer = (type: string, x = 0, y = 0, target: EventTarget = window) =>
    target.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }))
  const resize = () => window.dispatchEvent(new Event('resize'))
  return { api, box, header, wrapper, pointer, resize, down: (selector = 'h3') => pointer('pointerdown', 0, 0, header.querySelector(selector)!) }
}

describe('useWindowDrag', () => {
  it.each([
    ['libre', 30, 20, { x: 30, y: 20 }],
    ['por la izquierda y arriba', -5000, -5000, { x: 48 - 300, y: -100 }],
    ['por la derecha y abajo', 5000, 5000, { x: width - 48 - 100, y: height - 48 - 100 }],
  ])('arrastra %s dejando la cabecera alcanzable', (_case, x, y, expected) => {
    const { api, down, pointer } = setup()
    down()
    pointer('pointermove', x, y)
    expect(api.offset.value).toEqual(expected)
  })

  it.each(['pointerup', 'pointercancel'])('%s termina el arrastre', (end) => {
    const { api, down, pointer } = setup()
    down()
    pointer(end)
    pointer('pointermove', 40, 40)
    expect(api.offset.value).toEqual({ x: 0, y: 0 })
  })

  it('no arrastra sobre un botón', () => {
    const { api, down, pointer } = setup()
    down('button')
    pointer('pointermove', 40, 40)
    expect(api.offset.value).toEqual({ x: 0, y: 0 })
  })

  it.each([
    ['a la izquierda', { left: -400, right: -200, top: 100 }, { x: 248, y: 0 }],
    ['a la derecha', { left: width + 100, right: width + 300, top: 100 }, { x: -148, y: 0 }],
    ['por arriba', { left: 100, right: 300, top: -30 }, { x: 0, y: 30 }],
    ['por abajo', { left: 100, right: 300, top: height + 52 }, { x: 0, y: -100 }],
    ['dentro', { left: 100, right: 300, top: 100 }, { x: 0, y: 0 }],
  ])('al redimensionar con la cabecera %s la devuelve a la vista', (_case, moved, expected) => {
    const { api, box, down, pointer, resize } = setup()
    down()
    pointer('pointerup')
    Object.assign(box, moved)
    resize()
    expect(api.offset.value).toEqual(expected)
  })

  it.each([
    ['tras reiniciar', (context: ReturnType<typeof setup>) => context.api.reset()],
    ['con la cabecera desconectada', (context: ReturnType<typeof setup>) => context.header.remove()],
  ])('%s no recoloca al redimensionar', (_case, leave) => {
    const context = setup()
    context.down()
    context.pointer('pointerup')
    leave(context)
    context.box.top = -30
    context.resize()
    expect(context.api.offset.value).toEqual({ x: 0, y: 0 })
  })

  it('al desmontar deja de escuchar el arrastre y el redimensionado', () => {
    const { api, box, down, pointer, resize, wrapper } = setup()
    down()
    wrapper.unmount()
    box.top = -30
    pointer('pointermove', 40, 40)
    resize()
    expect(api.offset.value).toEqual({ x: 0, y: 0 })
  })
})
