import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import NebulaFloatingWindow from '../src/components/NebulaFloatingWindow.vue'
import { closeMenu, menu } from '../src/stores/menu'
import { resetLayers } from '../src/utils/layers'
import { dialogLevel, escape, levelOf, node } from './support/layers'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)
afterEach(() => {
  closeMenu()
  resetLayers()
  document.body.innerHTML = ''
})

describe('NebulaDialog y NebulaFloatingWindow en el servicio de capas', () => {
  it('cada marco toma un nivel del servicio, el velo por debajo de su panel', async () => {
    mount(NebulaDialog, { props: { modelValue: true, title: 'Fondo' }, attachTo: document.body })
    await flushPromises()
    mount(NebulaFloatingWindow, { props: { modelValue: true, title: 'Flotante' }, attachTo: document.body })
    await flushPromises()
    const upper = node('[aria-label="Flotante"]')!.closest<HTMLElement>('[data-modal-layer]')!
    expect(node('.scrim')!.style.zIndex).toBe('calc(var(--z-layer-base) + 0)')
    expect(dialogLevel()).toBe(1)
    expect(levelOf(upper)).toBe(11)
  })

  it('el primer Escape cierra solo el de arriba', async () => {
    const lower = mount(NebulaDialog, { props: { modelValue: true, title: 'Fondo' }, attachTo: document.body })
    const upper = mount(NebulaFloatingWindow, { props: { modelValue: true, title: 'Flotante' }, attachTo: document.body })
    await flushPromises()
    await escape()
    expect(upper.emitted('update:modelValue')).toEqual([[false]])
    expect(lower.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('NebulaFloatingWindow: menú de la cabecera', () => {
  async function floating() {
    const view = mount(NebulaFloatingWindow, { props: { modelValue: true, title: 'Flotante', size: 'sm' }, attachTo: document.body })
    await flushPromises()
    const panel = node('[aria-label="Flotante"]')!
    panel.getBoundingClientRect = () => new DOMRect(300, 100, 400, 300)
    return { view, panel }
  }
  async function choose(label: string): Promise<void> {
    node('.dh-menu')!.click()
    await flushPromises()
    menu.items.find((item) => item.label === label)!.action!()
    await flushPromises()
  }

  it('solo la ventana flotante lo ofrece, no el diálogo', async () => {
    mount(NebulaDialog, { props: { modelValue: true, title: 'Fijo' }, attachTo: document.body })
    await flushPromises()
    expect(node('.dh-menu')).toBeNull()
    await floating()
    expect(node('.dh-menu')).not.toBeNull()
  })

  it.each([
    ['Mover a la izquierda', () => -288],
    ['Mover al centro', () => 0],
    ['Mover a la derecha', () => window.innerWidth - 12 - 400 - 300],
  ])('«%s» desplaza la ventana sin arrastrar', async (label, shift) => {
    const { panel } = await floating()
    await choose(label)
    expect(panel.style.translate).toBe(`${shift()}px 0px`)
  })

  it('los tamaños cambian la clase y quitan el tamaño puesto con el asa de redimensionar', async () => {
    const { panel } = await floating()
    panel.style.width = '700px'
    panel.style.height = '500px'
    await choose('Tamaño grande')
    expect(panel.classList).toContain('s-lg')
    expect(panel.style.width).toBe('')
    expect(panel.style.height).toBe('')
    await choose('Tamaño pequeño')
    expect(panel.classList).toContain('s-sm')
  })

  it('las cabeceras de los marcos no son un banner', async () => {
    mount(NebulaDialog, { props: { modelValue: true, title: 'Uno' }, attachTo: document.body })
    mount(NebulaFloatingWindow, { props: { modelValue: true, title: 'Dos' }, attachTo: document.body })
    await flushPromises()
    expect(document.body.querySelectorAll('[role="dialog"] header')).toHaveLength(0)
    expect(document.body.querySelectorAll('.dh')).toHaveLength(2)
  })
})

describe('NebulaDialog y NebulaFloatingWindow densidad y punto móvil', () => {
  const FILE = 'components/internal/WindowFrame.vue'

  it('cambia a móvil en 720 px', () => {
    expect(mediaWidths(FILE)).toEqual(['max-width: 720px'])
  })

  it('el relleno de cabecera, cuerpo y pie sale del token de densidad de ventana', () => {
    expect(declaredIn(FILE, '.dh', 'padding')).toBe('var(--sp-5) var(--sp-5) var(--sp-3) var(--pad-window)')
    expect(declaredIn(FILE, '.db', 'padding')).toBe('var(--sp-2) var(--pad-window) var(--sp-6)')
    expect(declaredIn(FILE, '.df', 'padding')).toBe('var(--sp-4) var(--pad-window) var(--sp-6)')
    expect(sfcStyle(FILE)).not.toMatch(/\b(padding|gap|margin)[^;]*\b(10|16|32)px/)
  })
})
