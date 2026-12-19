import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaGlassMenu from '../../packages/ui/src/components/NebulaGlassMenu.vue'
import NebulaContextMenu from '../../packages/ui/src/components/NebulaContextMenu.vue'
import NebulaDrawer from '../../packages/ui/src/components/NebulaDrawer.vue'
import NebulaPopover from '../../packages/ui/src/components/NebulaPopover.vue'
import { closeMenu, menu } from '../../packages/ui/src/stores/menu'
import { resetLayers } from '../../packages/ui/src/utils/layers'

interface OverlayWorld {
  views?: VueWrapper[]
  drawer?: VueWrapper
  popover?: VueWrapper
  anchor?: HTMLElement
}

After({ tags: '@superposiciones' }, function (this: OverlayWorld) {
  closeMenu()
  this.views?.forEach((view) => view.unmount())
  resetLayers()
  document.body.innerHTML = ''
})

const actions = [{ label: 'Editar' }]
const node = (selector: string) => document.body.querySelector<HTMLElement>(selector)!
const levelOf = (element: HTMLElement) => Number(/\+ (\d+)\)/.exec(element.style.zIndex)![1])

function keep(world: OverlayWorld, view: VueWrapper): VueWrapper {
  world.views = [...(world.views ?? []), view]
  return view
}

async function rightClick(target: Element): Promise<void> {
  target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }))
  await flushPromises()
}

async function escapeOn(target: Element): Promise<void> {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
}

async function drawer(world: OverlayWorld, side: string, content = () => h('p', 'Detalle')): Promise<void> {
  const view = mount(NebulaDrawer, { props: { modelValue: true, side: side as never }, slots: { default: content }, attachTo: document.body })
  world.drawer = keep(world, view as never)
  await flushPromises()
}

Given('un panel lateral abierto con el lado {string}', async function (this: OverlayWorld, side: string) {
  await drawer(this, side)
})

Given('un panel lateral abierto con un área de menú contextual dentro', async function (this: OverlayWorld) {
  keep(this, mount(NebulaGlassMenu, { attachTo: document.body }) as never)
  await drawer(this, 'right', () => h(NebulaContextMenu, { items: actions }, { default: () => h('p', { class: 'zona' }, 'Zona') }))
})

Given('una superficie anclada abierta encima', async function (this: OverlayWorld) {
  this.popover = keep(this, mount(NebulaPopover, { props: { modelValue: true }, attachTo: document.body }) as never)
  await flushPromises()
})

Given('un ancla pegada al borde inferior de la pantalla', function (this: OverlayWorld) {
  this.anchor = document.body.appendChild(document.createElement('div'))
  const top = window.innerHeight - 20
  this.anchor.getBoundingClientRect = () => ({ top, bottom: window.innerHeight, left: 40, right: 120, width: 80, height: 20 }) as DOMRect
})

Given('un área con menú contextual que contiene un campo de texto', function (this: OverlayWorld) {
  keep(this, mount(NebulaContextMenu, { props: { items: actions }, slots: { default: '<input />' }, attachTo: document.body }) as never)
})

When('se abre la superficie anclada hacia abajo', async function (this: OverlayWorld) {
  const view = mount(NebulaPopover, { props: { modelValue: false, anchor: this.anchor }, slots: { default: '<p>Dato</p>' }, attachTo: document.body })
  keep(this, view as never)
  Object.defineProperty(window.HTMLDivElement.prototype, 'offsetHeight', { configurable: true, get: () => 120 })
  await view.setProps({ modelValue: true })
  await flushPromises()
  delete (window.HTMLDivElement.prototype as { offsetHeight?: number }).offsetHeight
})

When('se pulsa Escape sobre las superposiciones', async function () {
  await escapeOn(document.body)
})

When('se pulsa Escape sobre el menú contextual', async function () {
  await escapeOn(node('[role="menu"]'))
})

When('se hace clic derecho sobre el campo de texto', async function () {
  await rightClick(node('input'))
})

When('se hace clic derecho sobre esa área', async function () {
  await rightClick(node('.zona'))
})

When('se abre un área de menú contextual y se hace clic derecho en ella', async function (this: OverlayWorld) {
  keep(this, mount(NebulaGlassMenu, { attachTo: document.body }) as never)
  const view = mount(NebulaContextMenu, { props: { items: actions }, slots: { default: '<p>Fila</p>' }, attachTo: document.body })
  keep(this, view as never)
  await rightClick(view.element)
})

Then('el panel lateral queda anclado a la clase {string}', function (name: string) {
  assert.ok(node('aside').classList.contains(name))
})

Then('la superficie anclada pide cerrarse', function (this: OverlayWorld) {
  assert.deepEqual(this.popover!.emitted('update:modelValue'), [[false]])
})

Then('el panel lateral sigue sin pedir cierre', function (this: OverlayWorld) {
  assert.equal(this.drawer!.emitted('update:modelValue'), undefined)
})

Then('la superficie queda volteada hacia arriba', function () {
  assert.ok(node('[role="dialog"]').classList.contains('at-top'))
})

Then('no hay ningún menú contextual abierto', function () {
  assert.equal(menu.open, false)
})

Then('el menú está por encima del panel lateral', function () {
  assert.ok(levelOf(node('[role="menu"]')) > levelOf(node('.drawer-layer')))
})

Then('el menú contextual muestra la acción {string}', function (label: string) {
  assert.equal(menu.open, true)
  assert.ok(node('[role="menu"]').textContent!.includes(label))
})
