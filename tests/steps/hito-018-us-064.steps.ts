import assert from 'node:assert/strict'
import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import NebulaCommandPalette from '../../packages/ui/src/components/NebulaCommandPalette.vue'
import NebulaWidgetBoard from '../../packages/ui/src/components/NebulaWidgetBoard.vue'
import type { CommandChoice } from '../../packages/ui/src/utils/commandSearch'
import type { BoardWidget } from '../../packages/ui/src/utils/gridLayout'
import { resetHotkeys } from '../../packages/ui/src/utils/hotkeys'
import { resetLayers } from '../../packages/ui/src/utils/layers'
import type { NavGroup } from '../../packages/ui/src/utils/shell/nav'

interface BoardWorld {
  board?: VueWrapper
  layout?: { value: BoardWidget[] }
  editing?: { value: boolean }
  original?: string
  committed: BoardWidget[][]
  palette?: VueWrapper
  open?: { value: boolean }
  picked: CommandChoice[]
}

const originalMatchMedia = globalThis.matchMedia
const flush = async () => {
  await nextTick()
  await nextTick()
}

Before({ tags: '@tablero-us064' }, function (this: BoardWorld) {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof globalThis.matchMedia
  this.committed = []
  this.picked = []
})

After({ tags: '@tablero-us064' }, function (this: BoardWorld) {
  globalThis.matchMedia = originalMatchMedia
  this.board?.unmount()
  this.palette?.unmount()
  resetHotkeys()
  resetLayers()
  document.body.innerHTML = ''
})

const widgets = (): BoardWidget[] => [
  { id: 'ventas', title: 'Ventas', x: 0, y: 0, w: 4, h: 2 },
  { id: 'gastos', title: 'Gastos', x: 4, y: 0, w: 4, h: 2 },
]
const modules: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio' },
      { id: 'tareas', label: 'Tareas' },
      { id: 'bloqueado', label: 'Bloqueado', disabled: true },
    ],
  },
]
const actions = [{ id: 'tema', label: 'Cambiar de tema', run: () => undefined }]

function mountBoard(world: BoardWorld, editing: boolean) {
  const layout = ref(widgets())
  const state = ref(editing)
  world.layout = layout
  world.editing = state
  world.original = JSON.stringify(layout.value)
  world.board = mount(
    defineComponent({
      render: () =>
        h(NebulaWidgetBoard, {
          modelValue: layout.value,
          'onUpdate:modelValue': (value: BoardWidget[]) => (layout.value = value),
          editing: state.value,
          'onUpdate:editing': (value: boolean) => (state.value = value),
          onCommit: (value: BoardWidget[]) => world.committed.push(value),
        }),
    }),
    { attachTo: document.body },
  )
}

const widgetElement = (world: BoardWorld, title: string) => world.board!.find<HTMLElement>(`[data-widget="${title.toLowerCase()}"]`).element
const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }))
const byId = (world: BoardWorld, id: string) => world.layout!.value.find((item) => item.id === id)!

Given('un tablero de widgets en lectura', function (this: BoardWorld) {
  mountBoard(this, false)
})

Given('un tablero de widgets en edición', function (this: BoardWorld) {
  mountBoard(this, true)
})

When('se intenta arrastrar el widget {string} con el puntero', async function (this: BoardWorld, title: string) {
  widgetElement(this, title).dispatchEvent(new MouseEvent('pointerdown', { clientX: 5, clientY: 5, button: 0, bubbles: true }))
  window.dispatchEvent(new MouseEvent('pointermove', { clientX: 500, clientY: 500 }))
  window.dispatchEvent(new MouseEvent('pointerup', { clientX: 500, clientY: 500 }))
  key(widgetElement(this, title), 'ArrowRight')
  await flush()
})

When('se mueve el widget {string} a la columna {int}', async function (this: BoardWorld, title: string, column: number) {
  for (let step = 0; step < column; step += 1) {
    key(widgetElement(this, title), 'ArrowRight')
    await flush()
  }
})

When('se mueve el widget {string} con la flecha derecha', async function (this: BoardWorld, title: string) {
  key(widgetElement(this, title), 'ArrowRight')
  await flush()
})

When('se mueve el widget {string} con la flecha izquierda', async function (this: BoardWorld, title: string) {
  key(widgetElement(this, title), 'ArrowLeft')
  await flush()
})

When('se cancela la edición del tablero', async function (this: BoardWorld) {
  key(widgetElement(this, 'Ventas'), 'Escape')
  await flush()
})

When('se guarda la disposición del tablero', async function (this: BoardWorld) {
  await this.board!.findAll('button')
    .find((button) => button.text() === 'Guardar disposición')!
    .trigger('click')
  await flush()
})

Then('el tablero conserva su disposición original', function (this: BoardWorld) {
  assert.equal(JSON.stringify(this.layout!.value), this.original)
})

Then('el widget {string} termina en la columna {int}', function (this: BoardWorld, title: string, column: number) {
  assert.equal(byId(this, title.toLowerCase()).x + 1, column)
})

Then('ningún widget del tablero se solapa con otro', function (this: BoardWorld) {
  const items = this.layout!.value
  const clash = items.some((a, i) => items.some((b, j) => i < j && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h))
  assert.equal(clash, false)
})

Then('el tablero emitió una disposición guardada', function (this: BoardWorld) {
  assert.equal(this.committed.length, 1)
  assert.equal(this.committed[0].find((item) => item.id === 'ventas')!.x, 1)
})

Then('el tablero ya no está en edición', function (this: BoardWorld) {
  assert.equal(this.editing!.value, false)
})

function mountPalette(world: BoardWorld, start: boolean) {
  const open = ref(start)
  world.open = open
  world.palette = mount(
    defineComponent({
      render: () =>
        h(NebulaCommandPalette, {
          open: open.value,
          'onUpdate:open': (value: boolean) => (open.value = value),
          onSelect: (choice: CommandChoice) => world.picked.push(choice),
          modules,
          actions,
        }),
    }),
    { attachTo: document.body },
  )
}

const options = () => [...document.body.querySelectorAll('[role="option"]')]
const field = () => document.body.querySelector<HTMLInputElement>('input[role="combobox"]')!

Given('una paleta de comandos abierta', async function (this: BoardWorld) {
  mountPalette(this, true)
  await flush()
})

Given('una paleta de comandos cerrada', async function (this: BoardWorld) {
  mountPalette(this, false)
  await flush()
})

When('se escribe {string} en la paleta', async function (this: BoardWorld, text: string) {
  field().value = text
  field().dispatchEvent(new Event('input', { bubbles: true }))
  await flush()
})

When('se pulsa Ctrl+K', async function () {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
  await flush()
})

When('se pulsa Escape', async function () {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flush()
})

When('se pulsa flecha abajo y Intro en la paleta', async function () {
  key(field(), 'ArrowDown')
  await flush()
  key(field(), 'Enter')
  await flush()
})

Then('la paleta muestra {string}', function (text: string) {
  assert.ok(document.body.textContent!.includes(text))
})

Then('la paleta no lista ninguna opción', function () {
  assert.equal(options().length, 0)
})

Then('la paleta lista {int} opciones', function (count: number) {
  assert.equal(options().length, count)
})

Then('la paleta está abierta', function (this: BoardWorld) {
  assert.equal(this.open!.value, true)
  assert.ok(document.body.querySelector('[role="dialog"]'))
})

Then('la paleta está cerrada', function (this: BoardWorld) {
  assert.equal(this.open!.value, false)
  assert.equal(document.body.querySelector('[role="dialog"]'), null)
})

Then('la paleta emitió el módulo {string}', function (this: BoardWorld, label: string) {
  assert.equal(this.picked.length, 1)
  const choice = this.picked[0]
  assert.equal(choice.kind, 'module')
  assert.equal(choice.kind === 'module' && choice.item.label, label)
})
