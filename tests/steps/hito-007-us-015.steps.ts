import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaTable from '../../packages/ui/src/components/NebulaTable.vue'
import { registerRegion } from '../../packages/ui/src/utils/region'

interface TableWorld {
  orders?: VueWrapper
  width?: number
}

registerRegion({ id: 'test-de-us015', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const columns = [
  { key: 'folio', label: 'Folio' },
  { key: 'importe', label: 'Importe', sortable: true, numeric: true },
]

const orders = (amounts: number[]) => amounts.map((importe, index) => ({ folio: 'ABC'[index], importe }))

const viewport = (width: number) => (window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })

const render = (extra: Record<string, unknown> = {}) =>
  mount(NebulaTable, { props: { columns, rows: orders([30, 10, 20]), rowKey: 'folio', ariaLabel: 'Pedidos', ...extra } })

const folios = (world: TableWorld) => world.orders!.findAll('tbody tr.row').map((row) => row.find('td:not(.control-cell)').text())

After({ tags: '@tabla' }, function (this: TableWorld) {
  this.orders?.unmount()
  viewport(1024)
})

Given('una tabla de pedidos con importes repetidos', function (this: TableWorld) {
  this.orders = render({ rows: orders([5, 5, 5]) })
})

Given('una tabla de pedidos con importes distintos', function (this: TableWorld) {
  this.orders = render({ selectable: true })
})

Given('una tabla de pedidos sin filas', function (this: TableWorld) {
  this.orders = render({ rows: [], selectable: true })
})

Given('una tabla de pedidos expandible', function (this: TableWorld) {
  this.orders = render({ expandable: true })
})

Given('una tabla de pedidos con un total aportado de {int}', function (this: TableWorld, total: number) {
  this.orders = render({ totals: { importe: total } })
})

Given('una tabla de pedidos en la región alemana', function (this: TableWorld) {
  this.orders = render({ rows: orders([1234.5]), region: 'test-de-us015' })
})

Given('una pantalla de pedidos de {int} px', function (this: TableWorld, width: number) {
  this.width = width
})

When('se muestra la tabla de pedidos', function (this: TableWorld) {
  viewport(this.width!)
  this.orders = render()
})

async function sortBy(world: TableWorld, label: string, times: number) {
  const button = world.orders!.findAll('button.sort').find((item) => item.text() === label)
  assert.ok(button, `columna ${label}`)
  for (let index = 0; index < times; index += 1) await button.trigger('click')
}

When('se ordena la tabla de pedidos por {string} una vez', async function (this: TableWorld, label: string) {
  await sortBy(this, label, 1)
})

When('se ordena la tabla de pedidos por {string} dos veces', async function (this: TableWorld, label: string) {
  await sortBy(this, label, 2)
})

When('se marca el primer pedido', async function (this: TableWorld) {
  await this.orders!.find('tbody [role="checkbox"]').trigger('click')
})

When('se acciona dos veces el expansor de la primera fila de pedidos', async function (this: TableWorld) {
  const expander = () => this.orders!.find('tbody button.expander')
  await expander().trigger('click')
  assert.equal(expander().attributes('aria-expanded'), 'true')
  await expander().trigger('click')
})

Then('la tabla de pedidos muestra los folios {string}', function (this: TableWorld, expected: string) {
  assert.deepEqual(folios(this), expected.split(','))
})

Then('la casilla de selección total de pedidos está deshabilitada', function (this: TableWorld) {
  assert.notEqual(this.orders!.find('thead [role="checkbox"]').attributes('disabled'), undefined)
})

Then('la tabla de pedidos muestra {string}', function (this: TableWorld, text: string) {
  assert.equal(this.orders!.find('tbody .empty').text(), text)
})

Then('la tabla de pedidos no tiene filas expandidas', function (this: TableWorld) {
  assert.equal(this.orders!.find('tr.detail').exists(), false)
  assert.equal(this.orders!.find('tbody button.expander').attributes('aria-expanded'), 'false')
})

Then('el pie de la tabla de pedidos muestra {string}', function (this: TableWorld, total: string) {
  assert.equal(this.orders!.find('tfoot td').text(), total)
})

Then('los pedidos se presentan como {string}', function (this: TableWorld, view: string) {
  assert.equal(this.orders!.find('table').exists(), view === 'tabla')
  assert.equal(this.orders!.findAll('li.card').length, view === 'tarjetas' ? 3 : 0)
})

Then('el importe del pedido se muestra como {string} con cifras tabulares', function (this: TableWorld, text: string) {
  const cell = this.orders!.findAll('tbody td')[1]
  assert.equal(cell.text(), text)
  assert.ok(cell.classes().includes('n-num'))
})

Then('la tabla de pedidos informa la selección {string}', function (this: TableWorld, id: string) {
  assert.deepEqual(this.orders!.emitted('update:selected')?.at(-1), [[id]])
})
