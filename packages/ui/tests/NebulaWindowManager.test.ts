import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import NebulaWindowManager, { type WindowSpec } from '../src/components/NebulaWindowManager.vue'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { registerIcons } from '../src/icons'
import { closeMenu, menu } from '../src/stores/menu'
import { resetLayers } from '../src/utils/layers'
import { onMobile, sizedContainer } from './support/container'
import { escape, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const WIDE = 900
const TALL = 600
const two = (): WindowSpec[] => [
  { id: 'a', title: 'Uno' },
  { id: 'b', title: 'Dos', x: 100, y: 50, w: 300, h: 200 },
]

interface Setup {
  windows?: WindowSpec[]
  width?: number
  height?: number
  mobile?: boolean
  props?: Record<string, unknown>
  slots?: Record<string, string>
  provide?: Record<symbol, unknown>
}

async function open({ windows = two(), width = WIDE, height = TALL, mobile = false, props = {}, slots = {}, provide = {} }: Setup = {}) {
  onMobile(mobile)
  const resize = sizedContainer('.winman', width, height)
  const view = mount(NebulaWindowManager, { props: { windows, ...props }, slots, attachTo: document.body, global: { provide } })
  await flushPromises()
  return { view, resize }
}

const win = (title: string): HTMLElement =>
  [...document.body.querySelectorAll<HTMLElement>('.win')].find((element) => element.querySelector('.win-title')!.textContent!.trim() === title)!
const part = (title: string, selector: string) => win(title).querySelector<HTMLElement>(selector)!
const boxOf = (title: string) => {
  const { left, top, width, height } = win(title).style
  return [left, top, width, height].map((value) => parseFloat(value))
}

async function key(target: HTMLElement, name: string, shiftKey = false): Promise<void> {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true }))
  await flushPromises()
}

async function drag(handle: HTMLElement, dx: number, dy: number): Promise<void> {
  const at = (type: string, target: EventTarget, clientX: number, clientY: number) =>
    target.dispatchEvent(new PointerEvent(type, { clientX, clientY, bubbles: true }))
  at('pointerdown', handle, 0, 0)
  at('pointermove', window, dx, dy)
  at('pointerup', window, dx, dy)
  await flushPromises()
}

async function press(element: HTMLElement): Promise<void> {
  element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  await flushPromises()
}

describe('NebulaWindowManager', () => {
  it('pinta cada ventana como diálogo no modal con su título como nombre y la última activa', async () => {
    await open()
    const first = win('Uno')
    expect(first.getAttribute('role')).toBe('dialog')
    expect(first.hasAttribute('aria-modal')).toBe(false)
    expect(first.hasAttribute('data-modal-layer')).toBe(false)
    expect(document.getElementById(first.getAttribute('aria-labelledby')!)!.textContent!.trim()).toBe('Uno')
    expect(first.hasAttribute('aria-current')).toBe(false)
    expect(win('Dos').getAttribute('aria-current')).toBe('true')
    expect(part('Dos', '.win-close').getAttribute('aria-label')).toBe('Cerrar Dos')
    expect(part('Dos', '.win-move').getAttribute('aria-label')).toBe('Mover Dos')
    expect(part('Dos', '.win-resize').getAttribute('aria-label')).toBe('Redimensionar Dos con Mayús + flechas')
    expect(part('Dos', '.win-resize svg')).not.toBeNull()
    expect(boxOf('Uno')).toEqual([0, 0, 360, 240])
    expect(boxOf('Dos')).toEqual([100, 50, 300, 200])
  })

  it('usa los slots de título y contenido de cada ventana', async () => {
    await open({ slots: { 'title-a': '<b>Propio</b>', 'window-b': '<p class="cuerpo">Hola</p>' } })
    expect(node('.win-title b')!.textContent).toBe('Propio')
    expect(part('Dos', '.win-body .cuerpo')).not.toBeNull()
  })

  it('traduce las etiquetas y conserva los botones con un icono propio registrado', async () => {
    registerIcons({ grip: defineComponent({ render: () => h('i', { class: 'propio' }) }) })
    await open({ provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } })
    expect(part('Uno', '.win-close').getAttribute('aria-label')).toBe('Close Uno')
    expect(part('Uno', '.win-move').getAttribute('aria-label')).toBe('Move Uno')
    expect(part('Uno', '.win-resize').getAttribute('aria-label')).toBe('Resize Uno with Shift + arrow keys')
    expect(part('Uno', '.win-resize .propio')).not.toBeNull()
  })

  it('la ventana pulsada pasa al frente y lo avisa una sola vez, sin reordenar el DOM', async () => {
    const { view } = await open()
    await press(win('Uno'))
    await press(win('Uno'))
    expect(view.emitted('focus')).toEqual([['a']])
    expect(win('Uno').getAttribute('aria-current')).toBe('true')
    expect(Number(win('Uno').style.zIndex)).toBeGreaterThan(Number(win('Dos').style.zIndex))
    expect([...document.body.querySelectorAll('.win-title')].map((title) => title.textContent!.trim())).toEqual(['Uno', 'Dos'])
  })

  it('dar el foco a una ventana también la trae al frente', async () => {
    const { view } = await open()
    part('Uno', '.win-body').focus()
    await flushPromises()
    expect(view.emitted('focus')).toEqual([['a']])
  })

  it('arrastra por la barra sin salir del contenedor y publica la posición', async () => {
    const { view } = await open()
    await drag(part('Dos', '.win-move'), 20, 30)
    expect(boxOf('Dos')).toEqual([120, 80, 300, 200])
    await drag(part('Dos', '.win-bar'), 5000, 5000)
    expect(boxOf('Dos')).toEqual([600, 400, 300, 200])
    await drag(part('Dos', '.win-bar'), -5000, -5000)
    expect(boxOf('Dos')).toEqual([0, 0, 300, 200])
    const last = view.emitted<[WindowSpec[]]>('update:windows')!.at(-1)![0]
    expect(last[1]).toMatchObject({ id: 'b', x: 0, y: 0 })
  })

  it('el botón de cerrar no inicia un arrastre', async () => {
    const { view } = await open()
    await drag(part('Dos', '.win-close'), 50, 50)
    expect(view.emitted('update:windows')).toBeUndefined()
  })

  it('redimensiona con el asa entre el mínimo y el borde del contenedor', async () => {
    await open()
    await drag(part('Dos', '.win-resize'), 40, 20)
    expect(boxOf('Dos')).toEqual([100, 50, 340, 220])
    await drag(part('Dos', '.win-resize'), -5000, -5000)
    expect(boxOf('Dos')).toEqual([100, 50, 240, 160])
    await drag(part('Dos', '.win-resize'), 5000, 5000)
    expect(boxOf('Dos')).toEqual([100, 50, 800, 550])
  })

  it('respeta un mínimo propio', async () => {
    await open({ props: { minWidth: 320, minHeight: 220 } })
    expect(boxOf('Dos')).toEqual([100, 50, 320, 220])
  })

  it('mueve de 8 en 8 con las flechas y no sale del contenedor', async () => {
    await open()
    const move = part('Dos', '.win-move')
    await key(move, 'ArrowRight')
    await key(move, 'ArrowDown')
    expect(boxOf('Dos')).toEqual([108, 58, 300, 200])
    await key(move, 'ArrowLeft')
    await key(move, 'ArrowUp')
    await key(move, 'a')
    expect(boxOf('Dos')).toEqual([100, 50, 300, 200])
    await key(part('Uno', '.win-move'), 'ArrowLeft')
    expect(boxOf('Uno')).toEqual([0, 0, 360, 240])
  })

  it('redimensiona con Mayús y flechas, y sin Mayús no cambia', async () => {
    await open()
    const grip = part('Dos', '.win-resize')
    await key(grip, 'ArrowRight')
    await key(grip, 'Shift', true)
    expect(boxOf('Dos')).toEqual([100, 50, 300, 200])
    await key(grip, 'ArrowRight', true)
    await key(grip, 'ArrowDown', true)
    expect(boxOf('Dos')).toEqual([100, 50, 308, 208])
    for (let step = 0; step < 20; step += 1) await key(grip, 'ArrowUp', true)
    expect(boxOf('Dos')[3]).toBe(160)
  })

  it('cerrar la ventana activa pasa el foco a la siguiente y la última lo devuelve a quien lo tenía', async () => {
    const opener = document.body.appendChild(document.createElement('button'))
    const { view } = await open()
    opener.focus()
    part('Dos', '.win-close').focus()
    await flushPromises()
    part('Dos', '.win-close').click()
    await flushPromises()
    expect(view.emitted('close')).toEqual([['b']])
    expect(view.emitted('focus')).toEqual([['a']])
    expect(document.activeElement).toBe(win('Uno'))
    part('Uno', '.win-close').focus()
    part('Uno', '.win-close').click()
    await flushPromises()
    expect(node('.win')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('cerrar una ventana sin foco dentro no lo mueve', async () => {
    const { view } = await open()
    part('Uno', '.win-close').click()
    await flushPromises()
    expect(view.emitted('close')).toEqual([['a']])
    expect(view.emitted('focus')).toBeUndefined()
    expect(document.activeElement).toBe(document.body)
  })

  it('el host nunca ocupa capa, ni vacío ni con ventanas, y sigue los cambios de la lista', async () => {
    const { view } = await open({ windows: [] })
    expect(node('.win')).toBeNull()
    expect(node('.winman')!.style.zIndex).toBe('')
    await view.setProps({ windows: [{ id: 'c', title: 'Tres' }] })
    await flushPromises()
    expect(win('Tres').getAttribute('aria-current')).toBe('true')
    expect(node('.winman')!.style.zIndex).toBe('')
    await view.setProps({
      windows: [
        { id: 'c', title: 'Tres' },
        { id: 'd', title: 'Cuatro' },
      ],
    })
    expect(win('Cuatro').getAttribute('aria-current')).toBe('true')
  })

  it('funciona con v-model en el padre', async () => {
    onMobile(false)
    sizedContainer('.winman', WIDE, TALL)
    const windows = ref(two())
    mount(
      defineComponent({ render: () => h(NebulaWindowManager, { windows: windows.value, 'onUpdate:windows': (next: WindowSpec[]) => (windows.value = next) }) }),
      { attachTo: document.body },
    )
    await flushPromises()
    await key(part('Dos', '.win-move'), 'ArrowRight')
    expect(windows.value[1].x).toBe(108)
    part('Dos', '.win-close').click()
    await flushPromises()
    expect(windows.value.map((item) => item.id)).toEqual(['a'])
  })

  it('en un teléfono la ventana que no cabe ocupa la pantalla y Escape la cierra', async () => {
    const { view } = await open({ mobile: true, width: 340 })
    const full = win('Uno')
    expect(full).toBeDefined()
    const front = win('Dos')
    expect(front.classList).not.toContain('full')
    await press(full)
    expect(full.classList).toContain('full')
    expect(full.closest('.winman')).toBeNull()
    expect(full.getAttribute('aria-modal')).toBe('true')
    expect(full.style.left).toBe('')
    expect(full.querySelector('.win-resize')).toBeNull()
    expect(full.querySelector('.win-move')!.hasAttribute('role')).toBe(false)
    expect(full.querySelector('.win-move')!.hasAttribute('tabindex')).toBe(false)
    expect(node('.winman-scrim')).toBeNull()
    expect(full.contains(document.activeElement)).toBe(true)
    await drag(full.querySelector<HTMLElement>('.win-bar')!, 40, 40)
    await key(full.querySelector<HTMLElement>('.win-move')!, 'ArrowRight')
    expect(view.emitted('update:windows')).toBeUndefined()
    await escape()
    expect(view.emitted('close')).toEqual([['a']])
    expect(document.activeElement).toBe(win('Dos'))
  })

  it('en un teléfono una ventana demasiado alta también ocupa la pantalla', async () => {
    await open({ mobile: true, windows: [{ id: 'a', title: 'Uno', w: 300, h: 700 }] })
    expect(win('Uno').classList).toContain('full')
  })

  it('en un teléfono la ventana que cabe queda en su sitio', async () => {
    await open({ mobile: true, width: 400, windows: [{ id: 'a', title: 'Uno' }] })
    expect(win('Uno').classList).not.toContain('full')
    expect(win('Uno').hasAttribute('aria-modal')).toBe(false)
  })

  it('en un contenedor angosto la activa es una emergente atrapada y al ensanchar recupera su sitio', async () => {
    const { resize } = await open({ width: 400 })
    const popup = win('Dos')
    expect(popup.classList).toContain('popup')
    expect(popup.closest('.winman')).toBeNull()
    expect(popup.hasAttribute('data-modal-layer')).toBe(true)
    expect(levelOf(popup)).toBeGreaterThan(levelOf(node('.winman-scrim')!))
    expect(node('.winman')!.style.zIndex).toBe('')
    expect(popup.contains(document.activeElement)).toBe(true)
    const stops = [...popup.querySelectorAll<HTMLElement>('button, .win-body')]
    stops.at(-1)!.focus()
    await key(stops.at(-1)!, 'Tab')
    expect(document.activeElement).toBe(stops[0])
    await resize(WIDE)
    expect(win('Dos').classList).not.toContain('popup')
    expect(win('Dos').closest('.winman')).toBe(node('.winman'))
    expect(boxOf('Dos')).toEqual([100, 50, 300, 200])
    expect(node('.winman-scrim')).toBeNull()
    expect(win('Dos').contains(document.activeElement)).toBe(true)
  })

  it('al encoger el contenedor recorta sin perder la geometría guardada', async () => {
    const { resize } = await open()
    await resize(500, 180)
    expect(boxOf('Uno')).toEqual([0, 0, 360, 180])
    await resize(WIDE, TALL)
    expect(boxOf('Uno')).toEqual([0, 0, 360, 240])
  })

  it('los ids repetidos se muestran una sola vez y avisan en consola', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    await open({
      windows: [
        { id: 'a', title: 'Uno' },
        { id: 'a', title: 'Copia' },
      ],
    })
    expect(document.body.querySelectorAll('.win')).toHaveLength(1)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('un tamaño no numérico o bajo el mínimo no deja NaN en lo que se publica', async () => {
    const view = (
      await open({
        windows: [{ id: 'a', title: 'Uno', w: Number.NaN, h: Number.NaN, x: Number.NaN }],
      })
    ).view
    expect(boxOf('Uno').every(Number.isFinite)).toBe(true)
    await key(part('Uno', '.win-resize'), 'ArrowDown', true)
    const published = view.emitted('update:windows')!.at(-1)![0] as WindowSpec[]
    expect(Object.values(published[0]).every((value) => typeof value !== 'number' || Number.isFinite(value))).toBe(true)
    expect(published[0].h).toBeGreaterThanOrEqual(160)
  })

  describe('menú de la cabecera (mover y cambiar tamaño sin arrastrar)', () => {
    async function choose(title: string, label: string): Promise<void> {
      part(title, '.win-menu').click()
      await flushPromises()
      menu.items.find((item) => item.label === label)!.action!()
      await flushPromises()
    }

    afterEach(() => closeMenu())

    it('ofrece izquierda, centro, derecha y los tres tamaños', async () => {
      await open()
      part('Dos', '.win-menu').click()
      await flushPromises()
      expect(menu.items.filter((item) => !item.divider).map((item) => item.label)).toEqual([
        'Mover a la izquierda',
        'Mover al centro',
        'Mover a la derecha',
        'Tamaño pequeño',
        'Tamaño mediano',
        'Tamaño grande',
      ])
    })

    it.each([
      ['Mover a la izquierda', 0],
      ['Mover al centro', 300],
      ['Mover a la derecha', 600],
    ])('«%s» coloca la ventana en x = %i dentro del contenedor', async (label, x) => {
      await open()
      await choose('Dos', label)
      expect(boxOf('Dos')).toEqual([x, 50, 300, 200])
    })

    it.each([
      ['Tamaño pequeño', 360, 240],
      ['Tamaño mediano', 540, 360],
      ['Tamaño grande', 720, 480],
    ])('«%s» fija %i × %i sin salir del contenedor', async (label, w, h) => {
      await open()
      await choose('Dos', label)
      expect(boxOf('Dos').slice(2)).toEqual([w, h])
    })

    it('una ventana emergente a pantalla completa no ofrece el menú', async () => {
      await open({
        mobile: true,
        width: 400,
        windows: [
          { id: 'a', title: 'Uno' },
          { id: 'b', title: 'Dos', w: 500 },
        ],
      })
      expect(win('Dos').querySelector('.win-menu')).toBeNull()
      expect(win('Uno').querySelector('.win-menu')).not.toBeNull()
    })
  })
})
