import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeMenu, openMenu } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'
import { menuElement, menuHost, menuItems, pressKey } from './support/menu-host'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'
import { h } from 'vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

let host: VueWrapper
beforeEach(() => {
  host = menuHost()
})
afterEach(() => {
  closeMenu()
  host.unmount()
  setLocale('es')
  document.body.innerHTML = ''
})

const open = async (items: Parameters<typeof openMenu>[0], opts = {}) => {
  openMenu(items, 10, 10, opts)
  await flushPromises()
}

describe('NebulaGlassMenu: nombre y foco del item activo', () => {
  it('toma el nombre del diccionario o del título', async () => {
    setLocale('en')
    await open([{ label: 'A' }])
    expect(menuElement()!.getAttribute('aria-label')).toBe('Menu')
    closeMenu()
    await open([{ label: 'A' }], { title: 'Acciones' })
    expect(menuElement()!.getAttribute('aria-label')).toBe('Acciones')
  })

  it('las flechas mueven el foco saltando divisores y deshabilitados', async () => {
    await open([{ label: 'A' }, { divider: true }, { label: 'B', disabled: true }, { label: 'C' }])
    await pressKey('ArrowDown')
    expect(document.activeElement?.textContent?.trim()).toBe('A')
    await pressKey('ArrowDown')
    expect(document.activeElement?.textContent?.trim()).toBe('C')
    await pressKey('ArrowUp')
    expect(document.activeElement?.textContent?.trim()).toBe('A')
  })

  it('un ítem que pasa bajo el puntero quieto no secuestra el foco', async () => {
    await open([{ label: 'A' }, { label: 'B' }])
    await pressKey('ArrowDown')
    menuItems()[1].dispatchEvent(new Event('pointerenter'))
    expect(document.activeElement).toBe(menuItems()[0])
  })

  it('el puntero no marca un ítem deshabilitado', async () => {
    await open([{ label: 'A' }, { label: 'B', disabled: true }])
    await pressKey('ArrowDown')
    menuItems()[1].dispatchEvent(new Event('pointermove'))
    await flushPromises()
    expect(menuItems()[1].classList.contains('act')).toBe(false)
  })

  it('el puntero mueve el foco solo si ya estaba en un item', async () => {
    await open([{ label: 'A' }, { label: 'B' }])
    menuItems()[1].dispatchEvent(new Event('pointermove'))
    expect(document.activeElement).toBe(menuElement())
    await pressKey('ArrowUp')
    menuItems()[1].dispatchEvent(new Event('pointermove'))
    expect(document.activeElement).toBe(menuItems()[1])
  })

  it('abierto por encima del disparador escala desde su borde superior', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(160)
    openMenu([{ label: 'A' }], 10, window.innerHeight - 10, { anchorTop: window.innerHeight - 54 })
    await flushPromises()
    const top = parseFloat(menuElement()!.style.top)
    expect(menuElement()!.style.transformOrigin.split(' ')[1]).toBe(`${window.innerHeight - 54 - top}px`)
    vi.restoreAllMocks()
  })

  it('Enter ejecuta el item enfocado una sola vez', async () => {
    const action = vi.fn()
    await open([{ label: 'A', action }])
    await pressKey('ArrowDown')
    await pressKey('Enter')
    expect(action).toHaveBeenCalledTimes(1)
  })
})

describe('NebulaGlassMenu sobre una ventana (capas)', () => {
  it('queda encima, Escape lo cierra solo a él y devuelve el foco al origen', async () => {
    const host = menuHost()
    const { view, open } = await inDialog(() => h('button', { id: 'origen' }, 'abrir'))
    node('#origen')!.focus()
    openMenu([{ label: 'Uno' }], 10, 10)
    await flushPromises()
    expect(levelOf(menuElement()!)).toBeGreaterThan(dialogLevel())
    await escape(document.body)
    expect(document.activeElement).toBe(node('#origen'))
    expect(open.value).toBe(true)
    view.unmount()
    host.unmount()
  })
})

describe('NebulaGlassMenu densidad', () => {
  it('el alto de cada elemento sale de los tokens y no declara colores propios', () => {
    expect(declaredIn('components/NebulaGlassMenu.vue', '.mi', 'min-height')).toBe('var(--h-option)')
    expect(declaredIn('components/NebulaGlassMenu.vue', '.mi', 'padding')).toBe('var(--sp-2) var(--sp-4)')
    expect(sfcStyle('components/NebulaGlassMenu.vue')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i)
  })
})
