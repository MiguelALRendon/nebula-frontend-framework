import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaDivider from '../../packages/ui/src/components/NebulaDivider.vue'
import NebulaGrid from '../../packages/ui/src/components/NebulaGrid.vue'
import NebulaKbd from '../../packages/ui/src/components/NebulaKbd.vue'
import NebulaScrollArea from '../../packages/ui/src/components/NebulaScrollArea.vue'
import NebulaStack from '../../packages/ui/src/components/NebulaStack.vue'

interface LayoutWorld {
  stack: VueWrapper
  grid: VueWrapper
  area: VueWrapper
  kbd: VueWrapper
  divider: VueWrapper
}

After({ tags: '@layout-us047' }, function (this: LayoutWorld) {
  for (const wrapper of [this.stack, this.grid, this.area, this.kbd, this.divider]) wrapper?.unmount()
  document.body.innerHTML = ''
})

const styleOf = (wrapper: VueWrapper, selector: string) => (wrapper.get(selector).element as HTMLElement).style

Given('una pila con gap {int}', function (this: LayoutWorld, gap: number) {
  this.stack = mount(NebulaStack, { props: { gap }, attachTo: document.body })
})

Given('una pila con gap {string}', function (this: LayoutWorld, gap: string) {
  this.stack = mount(NebulaStack, { props: { gap: gap as unknown as number }, attachTo: document.body })
})

Given('una zona desplazable de {int} px de contenido en {int} px visibles', async function (this: LayoutWorld, content: number, visible: number) {
  this.area = mount(NebulaScrollArea, { props: { label: 'Zona' }, attachTo: document.body })
  const scroller = this.area.get('.scroller').element
  for (const [name, value] of Object.entries({ scrollTop: 0, scrollHeight: content, clientHeight: visible })) {
    Object.defineProperty(scroller, name, { value, configurable: true })
  }
  await this.area.get('.scroller').trigger('scroll')
})

Given('un atajo sin teclas', function (this: LayoutWorld) {
  this.kbd = mount(NebulaKbd, { props: { keys: [] }, attachTo: document.body })
})

Given('un atajo con las teclas {string}', function (this: LayoutWorld, keys: string) {
  this.kbd = mount(NebulaKbd, { props: { keys: keys.split(',') }, attachTo: document.body })
})

Given('un divisor sin etiqueta', function (this: LayoutWorld) {
  this.divider = mount(NebulaDivider, { attachTo: document.body })
})

Given('un divisor vertical con etiqueta {string}', function (this: LayoutWorld, label: string) {
  this.divider = mount(NebulaDivider, { props: { orientation: 'vertical', label }, attachTo: document.body })
})

Given('una rejilla de {int} columnas', function (this: LayoutWorld, columns: number) {
  this.grid = mount(NebulaGrid, { props: { columns }, attachTo: document.body })
})

Then('el gap de la pila es {string}', function (this: LayoutWorld, expected: string) {
  assert.equal(styleOf(this.stack, '.stack').gap, expected)
})

Then('la zona muestra {int} sombras', function (this: LayoutWorld, count: number) {
  assert.equal(this.area.findAll('.shadow.on').length, count)
})

Then('no se pinta ninguna tecla', function (this: LayoutWorld) {
  assert.equal(this.kbd.findAll('kbd').length, 0)
})

Then('el divisor no tiene texto ni nombre accesible', function (this: LayoutWorld) {
  const separator = this.divider.get('[role="separator"]')
  assert.equal(separator.text(), '')
  assert.equal(separator.attributes('aria-labelledby'), undefined)
  assert.equal(separator.attributes('aria-label'), undefined)
})

Then('el divisor es vertical y se llama {string}', function (this: LayoutWorld, label: string) {
  const separator = this.divider.get('[role="separator"]')
  assert.equal(separator.attributes('aria-orientation'), 'vertical')
  assert.equal(this.divider.get(`#${separator.attributes('aria-labelledby')}`).text(), label)
})

Then('la rejilla usa {string}', function (this: LayoutWorld, template: string) {
  assert.equal(styleOf(this.grid, '.grid').gridTemplateColumns, template)
})

Then('el atajo tiene {int} teclas y se lee {string}', function (this: LayoutWorld, count: number, spoken: string) {
  assert.equal(this.kbd.findAll('kbd').length, count)
  assert.ok(this.kbd.text().includes(spoken))
})
