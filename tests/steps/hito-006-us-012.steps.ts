import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaForm from '../../packages/ui/src/components/NebulaForm.vue'
import type { FormFieldDef, FormSchema } from '../../packages/ui/src/components/NebulaForm.types'

interface DeclarativeWorld {
  declarative?: VueWrapper
}

const name = (extra: Partial<FormFieldDef> = {}): FormFieldDef => ({ name: 'nombre', label: 'Nombre', control: 'text', ...extra })

const single = (field: FormFieldDef): FormSchema => ({ sections: [{ id: 'datos', title: 'Datos', fields: [field] }] })

const render = (schema: FormSchema, value?: string, sanitize = true) =>
  mount(NebulaForm, { props: { label: 'Alta', schema, sanitize, modelValue: value === undefined ? undefined : { nombre: value } } })

const submitted = (world: DeclarativeWorld) => {
  const model = world.declarative!.emitted('submit')?.[0]?.[0]
  assert.ok(model, 'no hubo envío')
  return model as Record<string, unknown>
}

After({ tags: '@declarativo' }, function (this: DeclarativeWorld) {
  this.declarative?.unmount()
})

Given('un formulario declarativo sin secciones', function (this: DeclarativeWorld) {
  this.declarative = render({ sections: [] })
})

Given('un formulario declarativo con un campo obligatorio y el valor {string}', function (this: DeclarativeWorld, value: string) {
  this.declarative = render(single(name({ required: true })), value)
})

Given('un formulario declarativo con un máximo de {int} caracteres y el valor {string}', function (this: DeclarativeWorld, max: number, value: string) {
  this.declarative = render(single(name({ rules: { maxLength: max } })), value)
})

Given('un formulario declarativo con saneo {string} y el valor {string}', function (this: DeclarativeWorld, mode: string, value: string) {
  this.declarative = render(single(name()), value, mode === 'activado')
})

Given('un formulario declarativo de dos secciones', function (this: DeclarativeWorld) {
  this.declarative = render({
    sections: [
      { id: 'a', title: 'General', fields: [name({ required: true })] },
      { id: 'b', title: 'Montos', columns: 2, fields: [{ name: 'importe', label: 'Importe', control: 'number' }] },
    ],
  })
})

When('se escribe {string} en {string}', async function (this: DeclarativeWorld, value: string, label: string) {
  const field = this.declarative!.findAll('.ff').find((item) => item.find('label').text().startsWith(label))
  assert.ok(field, `campo ${label}`)
  await field.find('input').setValue(value)
})

When('se envía el formulario declarativo', async function (this: DeclarativeWorld) {
  await this.declarative!.find('form').trigger('submit')
  await flushPromises()
})

Then('el formulario declarativo envía un modelo vacío', function (this: DeclarativeWorld) {
  assert.deepEqual(submitted(this), {})
})

Then('el formulario declarativo no emite {string}', function (this: DeclarativeWorld, event: string) {
  assert.equal(this.declarative!.emitted(event), undefined)
})

Then('el formulario declarativo emite {string}', function (this: DeclarativeWorld, event: string) {
  assert.equal(this.declarative!.emitted(event)?.length, 1)
})

Then('el formulario declarativo señala {string}', function (this: DeclarativeWorld, message: string) {
  assert.equal(this.declarative!.find('.ff-error').text(), message)
})

Then('el formulario declarativo envía el nombre {string}', function (this: DeclarativeWorld, value: string) {
  assert.equal(submitted(this).nombre, value)
})

Then('el formulario declarativo envía el importe {float}', function (this: DeclarativeWorld, value: number) {
  assert.equal(submitted(this).importe, value)
})
