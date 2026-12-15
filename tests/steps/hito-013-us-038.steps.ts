import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaTour from '../../packages/ui/src/components/NebulaTour.vue'
import { resetLayers } from '../../packages/ui/src/utils/layers'

interface TourWorld {
  tour?: VueWrapper
  restore?: () => void
}

After({ tags: '@recorrido-guiado' }, function (this: TourWorld) {
  this.tour?.unmount()
  this.restore?.()
  resetLayers()
  document.body.innerHTML = ''
})

const node = (selector: string) => document.body.querySelector<HTMLElement>(selector)

function target(name: string): void {
  const element = document.body.appendChild(document.createElement('div'))
  element.id = name
  element.getBoundingClientRect = () => new window.DOMRect(20, 20, 100, 40)
}

async function launch(world: TourWorld, names: string[]): Promise<void> {
  names.filter((name) => name !== 'ausente').forEach(target)
  const steps = names.map((name) => ({ target: `#${name}`, title: name, text: name }))
  world.tour = mount(NebulaTour, { props: { modelValue: true, steps }, attachTo: document.body }) as never
  await flushPromises()
}

async function cramped(world: TourWorld, mobile: boolean, containerWidth: number): Promise<void> {
  const originalMedia = window.matchMedia
  window.matchMedia = (() => ({ matches: mobile, addEventListener: () => undefined, removeEventListener: () => undefined })) as never
  const prototype = window.HTMLElement.prototype
  const originals = ['clientWidth', 'offsetWidth', 'offsetHeight'].map((name) => [name, Object.getOwnPropertyDescriptor(prototype, name)] as const)
  Object.defineProperty(prototype, 'clientWidth', { configurable: true, get: () => containerWidth })
  Object.defineProperty(prototype, 'offsetWidth', { configurable: true, get: () => 300 })
  Object.defineProperty(prototype, 'offsetHeight', { configurable: true, get: () => 5000 })
  world.restore = () =>
    originals.forEach(([name, descriptor]) => (descriptor ? Object.defineProperty(prototype, name, descriptor) : Reflect.deleteProperty(prototype, name)))
  await launch(world, ['alta'])
  window.matchMedia = originalMedia
}

async function key(name: string): Promise<void> {
  node('.nebula-tour-globe')!.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
  await flushPromises()
}

Given('un recorrido iniciado sobre los elementos {string}', async function (this: TourWorld, names: string) {
  await launch(this, names.split(',').filter(Boolean))
})

Given('un globo que no cabe en un teléfono', async function (this: TourWorld) {
  await cramped(this, true, 390)
})

Given('un globo que no cabe en un contenedor pequeño', async function (this: TourWorld) {
  await cramped(this, false, 400)
})

When('se pulsa la flecha izquierda del recorrido', async function () {
  await key('ArrowLeft')
})

When('se pulsa Escape en el recorrido', async function () {
  await key('Escape')
})

When('se avanza el recorrido {int} veces', async function (times: number) {
  for (let press = 0; press < times; press += 1) await key('ArrowRight')
})

Then('no hay globo de recorrido', function () {
  assert.equal(node('.nebula-tour-globe'), null)
})

Then('el recorrido pide cerrarse sin terminar', function (this: TourWorld) {
  assert.deepEqual(this.tour!.emitted('update:modelValue'), [[false]])
  assert.equal(this.tour!.emitted('finish'), undefined)
})

Then('el recorrido avisa del paso omitido {int}', function (this: TourWorld, index: number) {
  assert.deepEqual(this.tour!.emitted('step-missing'), [[index]])
})

Then('el globo muestra el paso {string}', function (position: string) {
  assert.equal(node('.nebula-tour-count')!.textContent, position)
})

Then('el recorrido avisa de que se omitió', function (this: TourWorld) {
  assert.equal(this.tour!.emitted('skip')!.length, 1)
})

Then('el recorrido avisa de que terminó', function (this: TourWorld) {
  assert.equal(this.tour!.emitted('finish')!.length, 1)
})

Then('el globo se muestra a pantalla completa', function () {
  assert.ok(node('.nebula-tour-globe')!.classList.contains('is-full'))
})

Then('el globo se muestra como emergente', function () {
  assert.ok(node('.nebula-tour-globe')!.classList.contains('is-popup'))
})
