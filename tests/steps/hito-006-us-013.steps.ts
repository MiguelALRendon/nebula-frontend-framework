import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaFormField from '../../packages/ui/src/components/NebulaFormField.vue'
import NebulaFormSection from '../../packages/ui/src/components/NebulaFormSection.vue'
import NebulaReadonlyField from '../../packages/ui/src/components/NebulaReadonlyField.vue'

interface FormWorld {
  form?: VueWrapper
}

interface Scope {
  id: string
  describedBy?: string
  invalid: boolean
}

const control =
  (tag: string) =>
  ({ id, describedBy, invalid }: Scope) =>
    h(tag, { id, 'data-control': '', 'aria-describedby': describedBy, 'aria-invalid': invalid || undefined })

const found = (world: FormWorld) => world.form!.find('[data-control]')

After({ tags: '@formulario' }, function (this: FormWorld) {
  this.form?.unmount()
})

Given('un campo de formulario {string} con un control {string} y el error {string}', function (this: FormWorld, label: string, tag: string, error: string) {
  this.form = mount(NebulaFormField, { props: { label, error }, slots: { default: control(tag) } })
})

Given('una sección de formulario con {int} columnas', function (this: FormWorld, columns: number) {
  this.form = mount(NebulaFormSection, { props: { title: 'Datos', columns: columns as 1 } })
})

Given('una sección de formulario con la descripción {string}', function (this: FormWorld, description: string) {
  this.form = mount(NebulaFormSection, { props: { title: 'Datos', description } })
})

Given('un campo de solo lectura con el número {float}', function (this: FormWorld, value: number) {
  this.form = mount(NebulaReadonlyField, { props: { label: 'Dato', value } })
})

Given('un campo de solo lectura sin valor', function (this: FormWorld) {
  this.form = mount(NebulaReadonlyField, { props: { label: 'Dato' } })
})

Given(
  'una sección {string} de {int} columnas con un campo obligatorio {string} y un dato {string} de {float}',
  function (this: FormWorld, title: string, columns: number, label: string, readonlyLabel: string, value: number) {
    this.form = mount(NebulaFormSection, {
      props: { title, columns: columns as 2 },
      slots: {
        default: () => [h(NebulaFormField, { label, required: true }, { default: control('input') }), h(NebulaReadonlyField, { label: readonlyLabel, value })],
      },
    })
  },
)

Then('el control del campo no queda marcado como inválido', function (this: FormWorld) {
  assert.equal(found(this).attributes('aria-invalid'), undefined)
})

Then('el campo de formulario no muestra ninguna alerta', function (this: FormWorld) {
  assert.equal(this.form!.find('[role=alert]').exists(), false)
})

Then('el control del campo está asociado a la etiqueta', function (this: FormWorld) {
  const id = found(this).attributes('id')
  assert.ok(id)
  assert.equal(this.form!.find('label').attributes('for'), id)
})

Then('el control del campo queda descrito por el texto {string}', function (this: FormWorld, text: string) {
  const described = found(this).attributes('aria-describedby')
  assert.equal(this.form!.find(`[id="${described}"]`).text(), text)
})

Then('la sección usa {int} columnas', function (this: FormWorld, columns: number) {
  assert.ok(this.form!.find('.fs-grid').classes().includes(`cols-${columns}`))
})

Then('la sección no muestra descripción', function (this: FormWorld) {
  assert.equal(this.form!.find('.fs-description').exists(), false)
})

Then('el valor de solo lectura es {string}', function (this: FormWorld, text: string) {
  assert.equal(this.form!.find('dd').text(), text)
})

Then('la sección se llama {string}', function (this: FormWorld, title: string) {
  assert.equal(this.form!.find('h3').text(), title)
})
