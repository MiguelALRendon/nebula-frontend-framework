import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaWindowManager from '../../packages/ui/src/components/NebulaWindowManager.vue'
import { closeMenu, menu } from '../../packages/ui/src/stores/menu'
import { resetLayers } from '../../packages/ui/src/utils/layers'

interface WindowsWorld {
  view?: VueWrapper
  restore?: () => void
}

After({ tags: '@ventanas-flotantes' }, function (this: WindowsWorld) {
  this.view?.unmount()
  this.restore?.()
  closeMenu()
  resetLayers()
  document.body.innerHTML = ''
})

const winOf = (title: string): HTMLElement =>
  [...document.body.querySelectorAll<HTMLElement>('.win')].find((element) => element.querySelector('.win-title')!.textContent!.trim() === title)!

async function manage(world: WindowsWorld, width: number, height: number, titles: string, mobile = false): Promise<void> {
  const originalMedia = window.matchMedia
  window.matchMedia = (() => ({ matches: mobile, addEventListener: () => undefined, removeEventListener: () => undefined })) as never
  const prototype = window.HTMLElement.prototype
  const originals = ['clientWidth', 'clientHeight'].map((name) => [name, Object.getOwnPropertyDescriptor(prototype, name)] as const)
  Object.defineProperty(prototype, 'clientWidth', { configurable: true, get: () => width })
  Object.defineProperty(prototype, 'clientHeight', { configurable: true, get: () => height })
  world.restore = () =>
    originals.forEach(([name, descriptor]) => (descriptor ? Object.defineProperty(prototype, name, descriptor) : Reflect.deleteProperty(prototype, name)))
  const windows = titles
    .split(',')
    .filter(Boolean)
    .map((title) => ({ id: title, title }))
  world.view = mount(NebulaWindowManager, { props: { windows }, attachTo: document.body }) as never
  await flushPromises()
  window.matchMedia = originalMedia
}

async function drag(handle: HTMLElement, dx: number, dy: number): Promise<void> {
  const at = (type: string, target: EventTarget, clientX: number, clientY: number) =>
    target.dispatchEvent(new window.PointerEvent(type, { clientX, clientY, bubbles: true }))
  at('pointerdown', handle, 0, 0)
  at('pointermove', window, dx, dy)
  at('pointerup', window, dx, dy)
  await flushPromises()
}

Given('un administrador de {int} por {int} con las ventanas {string}', async function (this: WindowsWorld, width: number, height: number, titles: string) {
  await manage(this, width, height, titles)
})

Given('un administrador de {int} por {int} sin ventanas', async function (this: WindowsWorld, width: number, height: number) {
  await manage(this, width, height, '')
})

Given(
  'un administrador en un teléfono de {int} por {int} con las ventanas {string}',
  async function (this: WindowsWorld, width: number, height: number, titles: string) {
    await manage(this, width, height, titles, true)
  },
)

When('se arrastra la barra de {string} {int} puntos a la derecha y {int} hacia abajo', async function (title: string, dx: number, dy: number) {
  await drag(winOf(title).querySelector<HTMLElement>('.win-bar')!, dx, dy)
})

When('se arrastra el asa de {string} {int} puntos hacia dentro', async function (title: string, distance: number) {
  await drag(winOf(title).querySelector<HTMLElement>('.win-resize')!, -distance, -distance)
})

When('se cierra la ventana {string}', async function (title: string) {
  const close = winOf(title).querySelector<HTMLElement>('.win-close')!
  close.focus()
  close.click()
  await flushPromises()
})

When('se pulsa sobre la ventana {string}', async function (title: string) {
  winOf(title).dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }))
  await flushPromises()
})

Then('la ventana {string} queda en {int} y {int}', function (title: string, x: number, y: number) {
  assert.deepEqual([winOf(title).style.left, winOf(title).style.top], [`${x}px`, `${y}px`])
})

Then('la ventana {string} mide {int} por {int}', function (title: string, width: number, height: number) {
  assert.deepEqual([winOf(title).style.width, winOf(title).style.height], [`${width}px`, `${height}px`])
})

Then('el foco queda en la ventana {string}', function (title: string) {
  assert.equal(document.activeElement, winOf(title))
})

Then('no hay ventanas flotantes', function () {
  assert.equal(document.body.querySelector('.win'), null)
})

Then('la ventana {string} se muestra a pantalla completa', function (title: string) {
  assert.ok(winOf(title).classList.contains('full'))
  assert.equal(winOf(title).getAttribute('aria-modal'), 'true')
})

Then('la ventana {string} se muestra como emergente', function (title: string) {
  assert.ok(winOf(title).classList.contains('popup'))
  assert.equal(winOf(title).querySelector('.win-resize'), null)
})

Then('la ventana {string} está al frente', function (title: string) {
  const front = Number(winOf(title).style.zIndex)
  const others = [...document.body.querySelectorAll<HTMLElement>('.win')].filter((element) => element !== winOf(title))
  assert.ok(others.every((element) => Number(element.style.zIndex) < front))
  assert.equal(winOf(title).getAttribute('aria-current'), 'true')
})

Then('el administrador avisa del foco en {string}', function (this: WindowsWorld, title: string) {
  assert.deepEqual(this.view!.emitted('focus'), [[title]])
})

When('se elige {string} en el menú de la ventana {string}', async function (label: string, title: string) {
  winOf(title).querySelector<HTMLElement>('.win-menu')!.click()
  await flushPromises()
  menu.items.find((item) => item.label === label)!.action!()
  await flushPromises()
})
