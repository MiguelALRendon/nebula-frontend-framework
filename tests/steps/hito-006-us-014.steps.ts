import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaFormActions from '../../packages/ui/src/components/NebulaFormActions.vue'
import NebulaAutosaveIndicator, { type AutosaveStatus } from '../../packages/ui/src/components/NebulaAutosaveIndicator.vue'

interface ActionsWorld {
  bar?: VueWrapper
  indicator?: VueWrapper
}

const bar = (props: Record<string, boolean>) => mount(NebulaFormActions, { props })

const indicator = (status: string, enabled = true) => mount(NebulaAutosaveIndicator, { props: { status: status as AutosaveStatus, enabled } })

const press = async (wrapper: VueWrapper, label: string) => {
  const button = wrapper.findAll('button').find((item) => item.text() === label)
  assert.ok(button, `botón ${label}`)
  await button.trigger('click')
}

After({ tags: '@acciones' }, function (this: ActionsWorld) {
  this.bar?.unmount()
  this.indicator?.unmount()
})

Given('una barra de acciones con cambios y guardando', function (this: ActionsWorld) {
  this.bar = bar({ dirty: true, saving: true })
})

Given('una barra de acciones sin cambios', function (this: ActionsWorld) {
  this.bar = bar({ dirty: false })
})

Given('una barra de acciones con cambios', function (this: ActionsWorld) {
  this.bar = bar({ dirty: true })
})

Given('un indicador de autoguardado en {string}', function (this: ActionsWorld, status: string) {
  this.indicator = indicator(status)
})

Given('un indicador de autoguardado desactivado en {string}', function (this: ActionsWorld, status: string) {
  this.indicator = indicator(status, false)
})

When('se pulsa {string} en la barra', async function (this: ActionsWorld, label: string) {
  await press(this.bar!, label)
})

When('se pulsa {string} en el indicador', async function (this: ActionsWorld, label: string) {
  await press(this.indicator!, label)
})

Then('la barra emite {string}', function (this: ActionsWorld, event: string) {
  assert.equal(this.bar!.emitted(event)?.length, 1)
})

Then('la barra no emite {string}', function (this: ActionsWorld, event: string) {
  assert.equal(this.bar!.emitted(event), undefined)
})

Then('la barra no muestra el aviso de cambios', function (this: ActionsWorld) {
  assert.equal(this.bar!.find('[role=status]').text(), '')
})

Then('la barra muestra el aviso {string}', function (this: ActionsWorld, text: string) {
  assert.equal(this.bar!.find('[role=status]').text(), text)
})

Then('el indicador no pinta nada', function (this: ActionsWorld) {
  assert.equal(this.indicator!.find('*').exists(), false)
})

Then('el indicador no muestra texto ni icono', function (this: ActionsWorld) {
  assert.equal(this.indicator!.text(), '')
  assert.equal(this.indicator!.find('svg').exists(), false)
})

Then('el indicador emite {string}', function (this: ActionsWorld, event: string) {
  assert.equal(this.indicator!.emitted(event)?.length, 1)
})

Then('el indicador muestra {string} con icono', function (this: ActionsWorld, text: string) {
  assert.equal(this.indicator!.find('[role=status]').text(), text)
  assert.ok(this.indicator!.find('svg.n-icon').exists())
})
