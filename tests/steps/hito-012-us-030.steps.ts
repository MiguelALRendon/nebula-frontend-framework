import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaAlert from '../../packages/ui/src/components/NebulaAlert.vue'
import NebulaBanner from '../../packages/ui/src/components/NebulaBanner.vue'
import NebulaResult from '../../packages/ui/src/components/NebulaResult.vue'

interface FeedbackWorld {
  view: VueWrapper
}

After({ tags: '@retroalimentacion' }, function (this: FeedbackWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

Given('un aviso en línea con el tono {string}', function (this: FeedbackWorld, tone: string) {
  this.view = mount(NebulaAlert, { props: { tone: tone as never } })
})

Given('un aviso en línea sin contenido', function (this: FeedbackWorld) {
  this.view = mount(NebulaAlert)
})

Given('un aviso en línea de error {string} con la acción {string}', function (this: FeedbackWorld, text: string, action: string) {
  this.view = mount(NebulaAlert, { props: { tone: 'error' }, slots: { default: text, action: `<button>${action}</button>` } })
})

Given('un banner visible controlado por la aplicación', function (this: FeedbackWorld) {
  this.view = mount(NebulaBanner, { props: { modelValue: true } })
})

Given('una pantalla de resultado {string}', function (this: FeedbackWorld, variant: string) {
  this.view = mount(NebulaResult, { props: { variant: variant as never } })
})

When('la persona descarta el banner y la aplicación repite el mismo valor', async function (this: FeedbackWorld) {
  await this.view.find('button').trigger('click')
  await this.view.setProps({ modelValue: true })
})

Then('el aviso en línea usa el tono {string}', function (this: FeedbackWorld, tone: string) {
  assert.ok(this.view.classes().includes(`t-${tone}`))
})

Then('el aviso en línea solo tiene su icono', function (this: FeedbackWorld) {
  assert.ok(this.view.find('.n-icon').exists())
  assert.equal(this.view.text(), '')
  assert.equal(this.view.find('button').exists(), false)
})

Then('el aviso en línea se anuncia como alerta con icono, texto y la acción {string}', function (this: FeedbackWorld, action: string) {
  assert.equal(this.view.attributes('role'), 'alert')
  assert.ok(this.view.find('.n-icon').exists())
  assert.ok(this.view.find('.text').text().length > 0)
  assert.equal(this.view.find('.action button').text(), action)
})

Then('el banner sigue oculto', function (this: FeedbackWorld) {
  assert.equal(this.view.find('.banner').exists(), false)
})

Then('la pantalla de resultado muestra el código {string} y el título {string}', function (this: FeedbackWorld, code: string, title: string) {
  assert.equal(this.view.find('.code').text(), code)
  assert.equal(this.view.find('h2').text(), title)
})
