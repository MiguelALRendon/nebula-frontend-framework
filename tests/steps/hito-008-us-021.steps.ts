import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaTransfer from '../../packages/ui/src/components/NebulaTransfer.vue'
import NebulaTreeSelect from '../../packages/ui/src/components/NebulaTreeSelect.vue'

interface AssignWorld {
  view?: VueWrapper
  loads?: number
}

const roles = [
  { id: 'ventas', label: 'Ventas' },
  { id: 'compras', label: 'Compras' },
  { id: 'root', label: 'Superusuario', disabled: true },
]

function renderTransfer(world: AssignWorld, assigned: string[]) {
  world.view = mount(NebulaTransfer, {
    attachTo: document.body,
    props: { items: roles, modelValue: assigned, 'onUpdate:modelValue': (ids: string[]) => void world.view!.setProps({ modelValue: ids }) },
  })
}

const find = (world: AssignWorld, selector: string) => world.view!.find<HTMLButtonElement>(selector)
const popover = () => document.body.querySelector('.ts-pop')

After({ tags: '@seleccion-y-transferencia' }, function (this: AssignWorld) {
  this.view?.unmount()
})

Given('un selector de cuentas con carga diferida', function (this: AssignWorld) {
  this.loads = 0
  this.view = mount(NebulaTreeSelect, {
    attachTo: document.body,
    props: {
      label: 'Cuenta',
      nodes: [{ id: '4', label: 'Ingresos', hasChildren: true }],
      loadChildren: () => {
        this.loads! += 1
        return Promise.resolve([])
      },
    },
  })
})

Given('una asignación de roles con {string} deshabilitado', function (this: AssignWorld, _id: string) {
  renderTransfer(this, [])
})

Given('una asignación con {string} y {string} asignados', function (this: AssignWorld, first: string, second: string) {
  renderTransfer(this, [first, second])
})

When('se abre el selector y se elige la cuenta {string}', async function (this: AssignWorld, id: string) {
  await find(this, '[role="combobox"]').trigger('click')
  await flushPromises()
  document.body.querySelector<HTMLElement>(`[role="treeitem"][data-id="${id}"]`)!.click()
  await flushPromises()
})

When('se abre el selector y se pulsa Escape', async function (this: AssignWorld) {
  await find(this, '[role="combobox"]').trigger('click')
  await flushPromises()
  assert.ok(popover())
  document.activeElement!.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
})

When('se mueve todo a asignados', async function (this: AssignWorld) {
  await find(this, 'button.move-all-right').trigger('click')
  await flushPromises()
})

When('se selecciona el asignado {string}', async function (this: AssignWorld, id: string) {
  await find(this, `.side.assigned [data-id="${id}"]`).trigger('click')
})

When('se baja el elemento seleccionado', async function (this: AssignWorld) {
  await find(this, 'button.down').trigger('click')
  await flushPromises()
})

Then('el selector avisa la cuenta {string} sin haber cargado hijos', function (this: AssignWorld, id: string) {
  assert.deepEqual(this.view!.emitted('update:modelValue'), [[id]])
  assert.equal(this.loads, 0)
})

Then('el selector queda cerrado sin avisar', function (this: AssignWorld) {
  assert.equal(popover(), null)
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('{string} sigue en disponibles', function (this: AssignWorld, id: string) {
  assert.equal(find(this, `.side.available [data-id="${id}"]`).exists(), true)
})

Then('mover la selección está deshabilitado', function (this: AssignWorld) {
  assert.equal(find(this, 'button.move-right').element.disabled, true)
  assert.equal(find(this, 'button.move-left').element.disabled, true)
})

Then('subir el elemento está deshabilitado', function (this: AssignWorld) {
  assert.equal(find(this, 'button.up').element.disabled, true)
})

Then('cada botón de la asignación tiene etiqueta', function (this: AssignWorld) {
  const buttons = this.view!.findAll('button.btn')
  assert.equal(buttons.length, 6)
  assert.ok(buttons.every((button) => !!button.attributes('aria-label')))
})

Then('los roles asignados son {string}', function (this: AssignWorld, ids: string) {
  assert.deepEqual(this.view!.emitted('update:modelValue')!.at(-1), [ids.split(',')])
})
