import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { effectScope, ref, type EffectScope, type Ref } from 'vue'
import { resetLayers, useLayer } from '../../packages/ui/src/utils/layers'

interface NamedLayer {
  open: Ref<boolean>
  zIndex: (offset?: number) => string
}

interface LayerWorld {
  scopes?: EffectScope[]
  layers?: Map<string, NamedLayer>
  escape?: KeyboardEvent
  opener?: HTMLButtonElement
}

After({ tags: '@capas' }, function (this: LayerWorld) {
  this.scopes?.forEach((scope) => scope.stop())
  resetLayers()
  document.body.innerHTML = ''
})

const layerOf = (world: LayerWorld, name: string): NamedLayer => world.layers!.get(name)!

const levelOf = (world: LayerWorld, name: string): number => Number(/\+ (\d+)\)/.exec(layerOf(world, name).zIndex())![1])

const escapeEvent = (): KeyboardEvent => new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })

Given('una capa {string} abierta', function (this: LayerWorld, name: string) {
  const open = ref(false)
  const scope = effectScope()
  const { zIndex } = scope.run(() => useLayer(open, { onEscape: () => (open.value = false) }))!
  open.value = true
  this.scopes = [...(this.scopes ?? []), scope]
  this.layers = (this.layers ?? new Map()).set(name, { open, zIndex })
})

Given('el foco en el botón que abre', function (this: LayerWorld) {
  this.opener = document.body.appendChild(document.createElement('button'))
  this.opener.focus()
})

When('se cierra la capa {string}', function (this: LayerWorld, name: string) {
  layerOf(this, name).open.value = false
})

When('la persona pulsa Escape', function (this: LayerWorld) {
  this.escape = escapeEvent()
  document.body.dispatchEvent(this.escape)
})

When('un control interno consume el Escape', function () {
  const control = document.body.appendChild(document.createElement('input'))
  control.addEventListener('keydown', (event) => event.preventDefault())
  control.dispatchEvent(escapeEvent())
})

Then('está abierta la capa {string}', function (this: LayerWorld, name: string) {
  assert.equal(layerOf(this, name).open.value, true)
})

Then('está cerrada la capa {string}', function (this: LayerWorld, name: string) {
  assert.equal(layerOf(this, name).open.value, false)
})

Then('la capa {string} está por encima de la capa {string}', function (this: LayerWorld, upper: string, lower: string) {
  assert.ok(levelOf(this, upper) > levelOf(this, lower))
})

Then('el Escape queda sin consumir', function (this: LayerWorld) {
  assert.equal(this.escape!.defaultPrevented, false)
})

Then('el foco vuelve al botón que abre', function (this: LayerWorld) {
  assert.equal(document.activeElement, this.opener)
})
