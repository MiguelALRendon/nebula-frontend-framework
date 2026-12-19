import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import NebulaGlassMenu from '../src/components/NebulaGlassMenu.vue'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import NebulaDrawer from '../src/components/NebulaDrawer.vue'
import { closeMenu, menu, openMenu } from '../src/stores/menu'
import { resetLayers } from '../src/utils/layers'
import { node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  closeMenu()
  resetLayers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function scene() {
  const a = ref(false)
  const b = ref(false)
  const view = mount(
    defineComponent({
      render: () =>
        h('div', [
          h('button', { id: 'origen' }, 'abrir'),
          h(
            NebulaDialog,
            { modelValue: a.value, title: 'A', 'onUpdate:modelValue': (value: boolean) => (a.value = value) },
            { default: () => h('button', { id: 'paso' }, 'paso') },
          ),
          h(
            NebulaDialog,
            { modelValue: b.value, title: 'B', 'onUpdate:modelValue': (value: boolean) => (b.value = value) },
            { default: () => h('input', { id: 'campo-b' }) },
          ),
        ]),
    }),
    { attachTo: document.body, global: { stubs: { transition: false } } },
  )
  return { a, b, view }
}

const origin = (): HTMLElement => document.getElementById('origen')!
const active = (): string => document.activeElement?.id ?? document.activeElement?.tagName ?? ''

describe('foco entre capas', () => {
  it('cerrar la capa inferior con otra encima y luego la de arriba devuelve el foco al origen, no al body', async () => {
    const { a, b } = scene()
    origin().focus()
    a.value = true
    await flushPromises()
    document.getElementById('paso')!.focus()
    b.value = true
    await flushPromises()
    a.value = false
    await flushPromises()
    b.value = false
    await flushPromises()
    expect(active()).toBe('origen')
  })

  it.each([
    ['cerrar la anterior primero', true],
    ['abrir la nueva primero', false],
  ])('cambiar una capa por otra en el mismo tick (%s) deja el foco dentro de la nueva y al cerrarla vuelve al origen', async (_name, closeFirst) => {
    const { a, b } = scene()
    origin().focus()
    a.value = true
    await flushPromises()
    document.getElementById('paso')!.focus()
    if (closeFirst) {
      a.value = false
      b.value = true
    } else {
      b.value = true
      a.value = false
    }
    await flushPromises()
    expect(node('[aria-label="B"]')!.contains(document.activeElement)).toBe(true)
    b.value = false
    await flushPromises()
    expect(active()).toBe('origen')
  })
})

describe('el velo cierra solo la capa de arriba', () => {
  function press(target: Element): void {
    target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    ;(target as HTMLElement).click()
  }

  it('con un menú abierto sobre un cajón, el primer clic en el velo cierra el menú y el segundo el cajón', async () => {
    const open = ref(true)
    mount(
      defineComponent({
        render: () =>
          h('div', [
            h(NebulaDrawer, { modelValue: open.value, title: 'Panel', 'onUpdate:modelValue': (value: boolean) => (open.value = value) }),
            h(NebulaGlassMenu),
          ]),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    openMenu([{ label: 'Editar' }], 10, 10)
    await flushPromises()
    expect(menu.open).toBe(true)
    press(node('.drawer-scrim')!)
    await flushPromises()
    expect(menu.open).toBe(false)
    expect(open.value).toBe(true)
    press(node('.drawer-scrim')!)
    await flushPromises()
    expect(open.value).toBe(false)
  })

  it('con un menú abierto sobre un diálogo, el primer clic en el fondo cierra solo el menú', async () => {
    const open = ref(true)
    mount(
      defineComponent({
        render: () =>
          h('div', [
            h(NebulaDialog, { modelValue: open.value, title: 'Fondo', 'onUpdate:modelValue': (value: boolean) => (open.value = value) }),
            h(NebulaGlassMenu),
          ]),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    openMenu([{ label: 'Editar' }], 10, 10)
    await flushPromises()
    press(node('.scrim')!)
    await flushPromises()
    expect(menu.open).toBe(false)
    expect(open.value).toBe(true)
    press(node('.scrim')!)
    await flushPromises()
    expect(open.value).toBe(false)
  })
})
