import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaChip from '../../packages/ui/src/components/NebulaChip.vue'
import NebulaCounterBadge from '../../packages/ui/src/components/NebulaCounterBadge.vue'
import NebulaTag from '../../packages/ui/src/components/NebulaTag.vue'

interface IndicatorWorld {
  view: VueWrapper
}

After({ tags: '@indicadores' }, function (this: IndicatorWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

Given(/^un contador con el valor (\S+)$/, function (this: IndicatorWorld, value: string) {
  this.view = mount(NebulaCounterBadge, { props: { value: Number(value) } })
})

Given('un contador en cero que se pinta siempre', function (this: IndicatorWorld) {
  this.view = mount(NebulaCounterBadge, { props: { value: 0, showZero: true } })
})

Given('una etiqueta con el sub-estado {string}', function (this: IndicatorWorld, substate: string) {
  this.view = mount(NebulaTag, { props: { substate } })
})

Given('un chip seleccionable y removible', function (this: IndicatorWorld) {
  this.view = mount(NebulaChip, { props: { selectable: true, removable: true }, slots: { default: 'Monterrey' } })
})

When('la persona pulsa quitar el chip', async function (this: IndicatorWorld) {
  await this.view.find('.tag-chip-remove').trigger('click')
})

Then('la burbuja del contador muestra {string}', function (this: IndicatorWorld, text: string) {
  assert.equal(this.view.find('.bubble').text(), text)
})

Then('el contador no tiene burbuja y se lee {string}', function (this: IndicatorWorld, spoken: string) {
  assert.equal(this.view.find('.bubble').exists(), false)
  assert.equal(this.view.find('.sr-only').text(), spoken)
})

Then('el contador no tiene burbuja ni texto', function (this: IndicatorWorld) {
  assert.equal(this.view.text(), '')
})

Then('la etiqueta usa el tono {string} con icono y el texto {string}', function (this: IndicatorWorld, tone: string, text: string) {
  assert.ok(this.view.classes().includes(`t-${tone}`))
  assert.ok(this.view.find('.n-icon').exists())
  assert.equal(this.view.find('.text').text(), text)
})

Then('el chip pide que lo quiten sin cambiar la selección', function (this: IndicatorWorld) {
  assert.equal(this.view.emitted('remove')?.length, 1)
  assert.equal(this.view.emitted('update:selected'), undefined)
})
