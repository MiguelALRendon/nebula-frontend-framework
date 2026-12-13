import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaPagination from '../../packages/ui/src/components/NebulaPagination.vue'
import NebulaTableToolbar from '../../packages/ui/src/components/NebulaTableToolbar.vue'
import { registerRegion } from '../../packages/ui/src/utils/region'

interface PagingWorld {
  view?: VueWrapper
}

registerRegion({ id: 'test-de-us016', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

After({ tags: '@paginacion' }, function (this: PagingWorld) {
  this.view?.unmount()
})

const paginate = (world: PagingWorld, props: Record<string, unknown>) => {
  world.view = mount(NebulaPagination, { props: { total: 30, ...props }, attachTo: document.body })
}

Given('una paginación de {int} filas', function (this: PagingWorld, total: number) {
  paginate(this, { total })
})

Given('una paginación de {int} filas con salto directo', function (this: PagingWorld, total: number) {
  paginate(this, { total, pageSize: 8, jump: true })
})

Given('una paginación de {int} filas en la página {int}', function (this: PagingWorld, total: number, page: number) {
  paginate(this, { total, page })
})

Given('una paginación de {int} filas en la región alemana', function (this: PagingWorld, total: number) {
  paginate(this, { total, region: 'test-de-us016' })
})

Given('una barra de pedidos con {int} seleccionados', function (this: PagingWorld, selectedCount: number) {
  this.view = mount(NebulaTableToolbar, {
    props: { selectedCount, quickFilters: [{ id: 'late', label: 'Vencidos' }], bulkActions: [{ id: 'export', label: 'Exportar' }] },
    attachTo: document.body,
  })
})

When('se salta a la página {string}', async function (this: PagingWorld, page: string) {
  const input = this.view!.find('input')
  await input.setValue(page)
  await input.trigger('keydown', { key: 'Enter' })
})

When('se eligen {int} filas por página', async function (this: PagingWorld, size: number) {
  await this.view!.find('button.control').trigger('click')
  const option = [...document.body.querySelectorAll<HTMLElement>('[role=option]')].find((item) => item.textContent!.trim().startsWith(`${size} `))
  assert.ok(option, `opción ${size}`)
  option.click()
})

When('se busca {string} en la barra de pedidos', async function (this: PagingWorld, text: string) {
  await this.view!.find('input').setValue(text)
})

When('se activa el filtro rápido {string}', async function (this: PagingWorld, label: string) {
  const filter = this.view!.findAll('button.quick').find((item) => item.text() === label)
  assert.ok(filter, `filtro ${label}`)
  await filter.trigger('click')
})

When('se elige la densidad compacta en la barra de pedidos', async function (this: PagingWorld) {
  await this.view!.findAll('[role=radio]')[1].trigger('click')
})

When('se pulsa la acción masiva {string}', async function (this: PagingWorld, label: string) {
  const action = this.view!.findAll('button.bulk').find((item) => item.text() === label)
  assert.ok(action, `acción ${label}`)
  await action.trigger('click')
})

Then('la paginación muestra {string} y sus controles están {string}', function (this: PagingWorld, summary: string, state: string) {
  assert.equal(this.view!.find('.summary').text(), summary)
  for (const selector of ['nav', '.size']) assert.equal(this.view!.find(selector).exists(), state === 'visibles')
})

Then('la paginación pide la página {int}', function (this: PagingWorld, page: number) {
  assert.deepEqual(this.view!.emitted('update:page')?.at(-1), [page])
})

Then('la paginación pide {int} filas por página', function (this: PagingWorld, size: number) {
  assert.deepEqual(this.view!.emitted('update:pageSize')?.at(-1), [size])
})

Then('la paginación cuenta {string}', function (this: PagingWorld, summary: string) {
  assert.equal(this.view!.find('.summary').text(), summary)
})

Then('la barra de pedidos no ofrece acciones masivas', function (this: PagingWorld) {
  assert.equal(this.view!.find('button.bulk').exists(), false)
})

Then('la barra de pedidos avisa la búsqueda, el filtro, la densidad y la acción', function (this: PagingWorld) {
  const last = (event: string) => this.view!.emitted(event)?.at(-1)
  assert.deepEqual(
    [last('update:search'), last('update:activeFilters'), last('update:density'), last('bulk-action')],
    [['norte'], [['late']], ['compact'], ['export']],
  )
})
