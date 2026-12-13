import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaAccordion from '../../packages/ui/src/components/NebulaAccordion.vue'
import NebulaBreadcrumb from '../../packages/ui/src/components/NebulaBreadcrumb.vue'
import NebulaSteps from '../../packages/ui/src/components/NebulaSteps.vue'
import NebulaTabs from '../../packages/ui/src/components/NebulaTabs.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'

interface InnerNavWorld {
  view?: VueWrapper
}

const sections = [
  { id: 'envio', title: 'Envío' },
  { id: 'notas', title: 'Notas' },
]
const steps = ['Cliente', 'Partidas', 'Pago', 'Resumen'].map((label) => ({ id: label, label }))

After({ tags: '@navegacion-interna' }, function (this: InnerNavWorld) {
  this.view?.unmount()
  setLocale('es')
})

Given('unas pestañas con la segunda deshabilitada', function (this: InnerNavWorld) {
  const items = [
    { id: 'datos', label: 'Datos' },
    { id: 'partidas', label: 'Partidas', disabled: true },
    { id: 'notas', label: 'Notas' },
  ]
  this.view = mount(NebulaTabs, { props: { items, modelValue: 'datos' } })
})

Given('unas migas móviles con solo {string}', function (this: InnerNavWorld, label: string) {
  ;(window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width: 600 })
  this.view = mount(NebulaBreadcrumb, { props: { items: [{ label, href: '/' }] } })
})

Given('unos pasos en el tercero con error en el primero', function (this: InnerNavWorld) {
  this.view = mount(NebulaSteps, { props: { steps: steps.map((step, index) => ({ ...step, error: index === 0 })), current: 2 } })
})

Given('unos pasos en inglés en el segundo de {int}', function (this: InnerNavWorld, total: number) {
  setLocale('en')
  this.view = mount(NebulaSteps, { props: { steps: steps.slice(0, total), current: 1 } })
})

Given('un acordeón con todas las secciones deshabilitadas', function (this: InnerNavWorld) {
  this.view = mount(NebulaAccordion, { props: { items: sections.map((item) => ({ ...item, disabled: true })), modelValue: [] } })
})

Given('un acordeón cerrado', function (this: InnerNavWorld) {
  this.view = mount(NebulaAccordion, { props: { items: sections, modelValue: [] } })
})

When('se pulsa {string} en la pestaña {string}', async function (this: InnerNavWorld, key: string, label: string) {
  await this.view!.findAll('[role="tab"]')
    .find((tab) => tab.text() === label)!
    .trigger('keydown', { key })
})

When('se pulsa la primera cabecera', async function (this: InnerNavWorld) {
  await this.view!.find('h3 button').trigger('click')
})

Then('se pide activar la pestaña {string}', function (this: InnerNavWorld, id: string) {
  assert.deepEqual(this.view!.emitted('update:modelValue'), [[id]])
})

Then('no se ofrece mostrar la ruta completa', function (this: InnerNavWorld) {
  assert.equal(this.view!.find('button').exists(), false)
})

Then('el paso {int} se anuncia como {string}', function (this: InnerNavWorld, position: number, state: string) {
  assert.equal(this.view!.findAll('li')[position - 1].find('.st-state').text(), state)
})

Then('el paso {int} muestra {string}', function (this: InnerNavWorld, position: number, text: string) {
  assert.equal(this.view!.findAll('li')[position - 1].find('.st-position').text(), text)
})

Then('el acordeón no pide abrir ninguna sección', function (this: InnerNavWorld) {
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('el acordeón pide abrir la sección {string}', function (this: InnerNavWorld, id: string) {
  assert.deepEqual(this.view!.emitted('update:modelValue'), [[[id]]])
})
