import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaChartLegend from '../../packages/ui/src/components/NebulaChartLegend.vue'

interface LegendWorld {
  view: VueWrapper
}

After({ tags: '@graficas-leyenda' }, function (this: LegendWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

const split = (list: string) => (list === '' ? [] : list.split(','))
const buttonOf = (world: LegendWorld, id: string) => world.view.find(`button[data-mark="${id}"]`)

function build(world: LegendWorld, items: string, active: string, minActive = 0) {
  world.view = mount(NebulaChartLegend, {
    props: { items: split(items).map((id) => ({ id, label: id.toUpperCase() })), modelValue: split(active), minActive },
    attachTo: document.body,
  })
}

Given('una leyenda sin items', function (this: LegendWorld) {
  build(this, '', '')
})

Given('una leyenda con los items {string} activos {string}', function (this: LegendWorld, items: string, active: string) {
  build(this, items, active)
})

Given('una leyenda con los items {string} activos {string} y mínimo {int}', function (this: LegendWorld, items: string, active: string, minimum: number) {
  build(this, items, active, minimum)
})

When('se hace clic en el item {string} de la leyenda', async function (this: LegendWorld, id: string) {
  await buttonOf(this, id).trigger('click')
})

When('se pulsa la flecha derecha sobre el item {string} de la leyenda', async function (this: LegendWorld, id: string) {
  await buttonOf(this, id).trigger('keydown', { key: 'ArrowRight' })
  await this.view.vm.$nextTick()
})

Then('la leyenda tiene {int} botones', function (this: LegendWorld, count: number) {
  assert.equal(this.view.findAll('button.legend-item').length, count)
})

Then('la leyenda tiene {int} botones activos', function (this: LegendWorld, count: number) {
  assert.equal(this.view.findAll('button[aria-pressed="true"]').length, count)
})

Then('la leyenda emite la lista {string}', function (this: LegendWorld, list: string) {
  assert.deepEqual(this.view.emitted('update:modelValue'), [[split(list)]])
})

Then('la leyenda no emite nada', function (this: LegendWorld) {
  assert.equal(this.view.emitted('update:modelValue'), undefined)
})

Then('el foco queda en el item {string} de la leyenda', function (this: LegendWorld, id: string) {
  assert.equal(document.activeElement, buttonOf(this, id).element)
})
