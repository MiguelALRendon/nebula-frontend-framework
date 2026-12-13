import assert from 'node:assert/strict'
import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaColumnChooser from '../../packages/ui/src/components/NebulaColumnChooser.vue'
import NebulaFilterChips from '../../packages/ui/src/components/NebulaFilterChips.vue'

interface ChooserWorld {
  view?: VueWrapper
  stored?: number
}

const columns = () => [
  { key: 'folio', label: 'Folio', visible: true },
  { key: 'cliente', label: 'Cliente', visible: true },
  { key: 'importe', label: 'Importe', visible: true },
]

const choose = (list: ReturnType<typeof columns>) => mount(NebulaColumnChooser, { props: { columns: list }, attachTo: document.body })

const chips = (filters: { id: string; label: string; value: string }[]) => mount(NebulaFilterChips, { props: { filters }, attachTo: document.body })

Before({ tags: '@columnas' }, function (this: ChooserWorld) {
  localStorage.clear()
})

After({ tags: '@columnas' }, function (this: ChooserWorld) {
  this.view?.unmount()
})

Given('un selector de columnas con una sola visible', function (this: ChooserWorld) {
  this.view = choose(columns().map((column, index) => ({ ...column, visible: index === 0 })))
})

Given('un selector de columnas de pedidos', function (this: ChooserWorld) {
  this.view = choose(columns())
})

Given('unos chips de filtro sin filtros', function (this: ChooserWorld) {
  this.view = chips([])
})

Given('unos chips de filtro de pedidos', function (this: ChooserWorld) {
  this.view = chips([
    { id: 'estado', label: 'Estado', value: 'Activo' },
    { id: 'cliente', label: 'Cliente', value: 'Norte' },
  ])
})

When('se intenta ocultar la columna visible del selector', async function (this: ChooserWorld) {
  await this.view!.find('[role=checkbox]').trigger('click')
})

When('se restablece el selector de columnas', async function (this: ChooserWorld) {
  await this.view!.find('button.reset').trigger('click')
})

When('se oculta la columna {string} del selector', async function (this: ChooserWorld, label: string) {
  await this.view!.find(`[role=checkbox][aria-label="${label}"]`).trigger('click')
})

When('se baja la columna {string} del selector', async function (this: ChooserWorld, label: string) {
  await this.view!.find(`button[aria-label="Bajar ${label}"]`).trigger('click')
})

When('se pide quitar el filtro {string}', async function (this: ChooserWorld, label: string) {
  await this.view!.find(`button[aria-label="Quitar filtro ${label}"]`).trigger('click')
})

Then('el selector de columnas no avisa cambios', function (this: ChooserWorld) {
  assert.equal(this.view!.emitted('update:columns'), undefined)
})

Then('el botón {string} del selector está deshabilitado', function (this: ChooserWorld, label: string) {
  assert.notEqual(this.view!.find(`button[aria-label="${label}"]`).attributes('disabled'), undefined)
})

Then('el selector de columnas pide restablecer sin guardar nada', function (this: ChooserWorld) {
  assert.equal(this.view!.emitted('reset')?.length, 1)
  assert.equal(localStorage.length + sessionStorage.length, 0)
})

Then('el selector de columnas avisa las visibles {string} en el orden {string}', function (this: ChooserWorld, visible: string, order: string) {
  assert.deepEqual(this.view!.emitted('change')?.at(-1), [{ visible: visible.split(','), order: order.split(',') }])
})

Then('los chips de filtro no muestran elementos', function (this: ChooserWorld) {
  assert.equal(this.view!.findAll('li').length, 0)
  assert.equal(this.view!.text(), '')
})

Then('los chips de filtro piden quitar {string}', function (this: ChooserWorld, id: string) {
  assert.deepEqual(this.view!.emitted('remove')?.at(-1), [id])
})

Then('siguen mostrando {int} filtros', function (this: ChooserWorld, count: number) {
  assert.equal(this.view!.findAll('li').length, count)
})
