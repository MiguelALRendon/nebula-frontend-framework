import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaSortableList, { type SortItem } from '../../packages/ui/src/components/NebulaSortableList.vue'
import { nextFrame } from './frame'

interface SortWorld {
  view?: VueWrapper
  restore?: () => void
}

const stepsOf = (count: number): SortItem[] => Array.from({ length: count }, (_, index) => ({ id: String(index + 1), label: `Paso ${index + 1}` }))

function renderList(world: SortWorld, count: number, maxHeight?: string) {
  world.view = mount(NebulaSortableList, { attachTo: document.body, props: { modelValue: stepsOf(count), label: 'Pasos', maxHeight } })
}

const handle = (world: SortWorld, id: string) => world.view!.find(`[data-id="${id}"] .handle`)
const painted = (world: SortWorld) => world.view!.findAll('.sort-row').map((row) => row.attributes('data-id'))

function fakeOverflow(world: SortWorld) {
  const originals = { matchMedia: window.matchMedia, ResizeObserver: globalThis.ResizeObserver }
  const prototype = window.HTMLElement.prototype
  Object.defineProperty(prototype, 'scrollHeight', { configurable: true, get: () => 300 })
  Object.defineProperty(prototype, 'clientHeight', { configurable: true, get: () => 100 })
  window.matchMedia = ((media: string) => ({
    media,
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
  globalThis.ResizeObserver = class {
    constructor(private readonly notify: (entries: unknown[]) => void) {}
    observe(): void {
      this.notify([{ contentRect: { width: 360 } }])
    }
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver
  world.restore = () => {
    delete (prototype as unknown as Record<string, unknown>).scrollHeight
    delete (prototype as unknown as Record<string, unknown>).clientHeight
    window.matchMedia = originals.matchMedia
    globalThis.ResizeObserver = originals.ResizeObserver
  }
}

After({ tags: '@vacio-y-reorden' }, function (this: SortWorld) {
  this.view?.unmount()
  this.restore?.()
})

Given('una lista reordenable de {int} pasos', function (this: SortWorld, count: number) {
  renderList(this, count)
})

Given('una lista reordenable en móvil cuyo contenido no cabe', async function (this: SortWorld) {
  fakeOverflow(this)
  renderList(this, 3, 'var(--h-row)')
  await flushPromises()
})

When('se pulsa subir en el paso {string}', async function (this: SortWorld, id: string) {
  await this.view!.find(`[data-id="${id}"] .up`).trigger('click')
})

When('se pulsa bajar en el paso {string}', async function (this: SortWorld, id: string) {
  await this.view!.find(`[data-id="${id}"] .down`).trigger('click')
})

When('se toma el paso {string}, se baja y se pulsa Escape', async function (this: SortWorld, id: string) {
  for (const key of [' ', 'ArrowDown', 'Escape']) await handle(this, id).trigger('keydown', { key })
})

When('se toma el paso {string}, se baja y se suelta', async function (this: SortWorld, id: string) {
  for (const key of [' ', 'ArrowDown', ' ']) await handle(this, id).trigger('keydown', { key })
})

When('se arrastra el paso {string} y el puntero se cancela', async function (this: SortWorld, id: string) {
  const pointer = (type: string, clientY: number) =>
    Object.assign(new window.Event(type, { bubbles: true, cancelable: true }), { button: 0, buttons: 1, clientX: 0, clientY })
  handle(this, id).element.dispatchEvent(pointer('pointerdown', 0))
  window.dispatchEvent(pointer('pointermove', 30))
  window.dispatchEvent(pointer('pointercancel', 30))
  await flushPromises()
})

When('se pide reordenar la lista', async function (this: SortWorld) {
  await nextFrame()
  await this.view!.find('button.expand').trigger('click')
  await flushPromises()
})

Then('la lista no avisa un orden nuevo', function (this: SortWorld) {
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('el orden pintado es {string}', function (this: SortWorld, ids: string) {
  assert.deepEqual(painted(this), ids.split(','))
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('se ve el estado vacío con su ilustración oculta al lector', function (this: SortWorld) {
  assert.equal(this.view!.find('.n-empty .title').text(), 'Sin elementos')
  assert.equal(this.view!.find('.n-empty svg').attributes('aria-hidden'), 'true')
})

Then('la lista se abre a pantalla completa', function () {
  assert.ok(document.body.querySelector('.panel-layer.full [role="dialog"] .sort-row'))
})

Then('la lista avisa el orden {string}', function (this: SortWorld, ids: string) {
  const [items] = this.view!.emitted('update:modelValue')!.at(-1) as [SortItem[]]
  assert.deepEqual(
    items.map((item) => item.id),
    ids.split(','),
  )
})
