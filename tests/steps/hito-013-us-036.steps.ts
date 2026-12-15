import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaBottomSheet from '../../packages/ui/src/components/NebulaBottomSheet.vue'
import NebulaHotkeysHelp from '../../packages/ui/src/components/NebulaHotkeysHelp.vue'
import NebulaLightbox from '../../packages/ui/src/components/NebulaLightbox.vue'
import { registerHotkey, resetHotkeys } from '../../packages/ui/src/utils/hotkeys'
import { resetLayers } from '../../packages/ui/src/utils/layers'

interface SheetWorld {
  views?: VueWrapper[]
  sheet?: VueWrapper
  viewer?: VueWrapper
}

After({ tags: '@hoja-visor-atajos' }, function (this: SheetWorld) {
  this.views?.forEach((view) => view.unmount())
  resetHotkeys()
  resetLayers()
  document.body.innerHTML = ''
})

const node = (selector: string) => document.body.querySelector<HTMLElement>(selector)!

function keep(world: SheetWorld, view: VueWrapper): VueWrapper {
  world.views = [...(world.views ?? []), view]
  return view
}

function pointer(target: EventTarget, type: string, clientY: number, time: number): void {
  const event = new window.PointerEvent(type, { clientY, bubbles: true })
  Object.defineProperty(event, 'timeStamp', { value: time })
  target.dispatchEvent(event)
}

async function key(target: Element, name: string): Promise<void> {
  target.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
  await flushPromises()
}

Given('una hoja inferior abierta en un teléfono', async function (this: SheetWorld) {
  const original = window.matchMedia
  window.matchMedia = (() => ({ matches: true, addEventListener: () => undefined, removeEventListener: () => undefined })) as never
  this.sheet = keep(this, mount(NebulaBottomSheet, { props: { modelValue: true }, attachTo: document.body }) as never)
  window.matchMedia = original
  await flushPromises()
  Object.defineProperty(node('.sheet'), 'offsetHeight', { value: 400 })
})

Given('un visor abierto con las fuentes {string}', async function (this: SheetWorld, sources: string) {
  const images = sources.split(',').map((src) => ({ src, alt: src }))
  this.viewer = keep(this, mount(NebulaLightbox, { props: { modelValue: true, images }, attachTo: document.body }) as never)
  await flushPromises()
})

Given('el atajo {string} registrado como {string}', function (keys: string, label: string) {
  registerHotkey({ keys, label })
})

Given('la ayuda de atajos abierta', async function (this: SheetWorld) {
  keep(this, mount(NebulaHotkeysHelp, { props: { modelValue: true }, attachTo: document.body }) as never)
  await flushPromises()
})

When('se arrastra su asa {int} puntos en {int} milisegundos', async function (distance: number, duration: number) {
  pointer(node('.sheet-handle'), 'pointerdown', 100, 0)
  pointer(window, 'pointermove', 100 + distance, duration)
  pointer(window, 'pointerup', 100 + distance, duration)
  await flushPromises()
})

When('se pulsa Escape en la hoja', async function () {
  await key(node('.sheet'), 'Escape')
})

When('se pulsa la flecha derecha {int} veces', async function (times: number) {
  for (let press = 0; press < times; press += 1) await key(node('.lightbox'), 'ArrowRight')
})

Then('la hoja no pide cerrarse', function (this: SheetWorld) {
  assert.equal(this.sheet!.emitted('update:modelValue'), undefined)
})

Then('la hoja pide cerrarse', function (this: SheetWorld) {
  assert.deepEqual(this.sheet!.emitted('update:modelValue'), [[false]])
})

Then('el visor avisa de la fuente inválida {int}', function (this: SheetWorld, index: number) {
  assert.deepEqual(this.viewer!.emitted('invalid-source'), [[index]])
})

Then('el visor muestra {string} como {string}', function (src: string, position: string) {
  assert.equal(node('.lightbox img').getAttribute('src'), src)
  assert.equal(node('.lightbox-count').textContent, position)
})

Then('el visor dice {string}', function (text: string) {
  assert.equal(node('.lightbox-empty').textContent, text)
})

Then('la ayuda muestra {string}', function (text: string) {
  assert.ok(node('.hotkeys').textContent!.includes(text))
})
