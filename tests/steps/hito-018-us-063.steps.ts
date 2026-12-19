import assert from 'node:assert/strict'
import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import NebulaEditableLineGrid from '../../packages/ui/src/components/NebulaEditableLineGrid.vue'
import NebulaPivotTable from '../../packages/ui/src/components/NebulaPivotTable.vue'
import NebulaVirtualTable from '../../packages/ui/src/components/NebulaVirtualTable.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'
import type { LineColumn, LineRow } from '../../packages/ui/src/utils/lineGrid'
import type { TableColumn } from '../../packages/ui/src/utils/table'

interface TablesWorld {
  virtual?: VueWrapper
  pivot?: VueWrapper
  grid?: VueWrapper
  gridRows?: { value: LineRow[] }
  added?: number
}

const originalMatchMedia = globalThis.matchMedia

Before({ tags: '@tablas-us063' }, function () {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof globalThis.matchMedia
})

After({ tags: '@tablas-us063' }, function (this: TablesWorld) {
  globalThis.matchMedia = originalMatchMedia
  this.virtual?.unmount()
  this.pivot?.unmount()
  this.grid?.unmount()
  setLocale('es')
  document.body.innerHTML = ''
})

const flush = async () => {
  await nextTick()
  await nextTick()
}

const virtualColumns: TableColumn[] = [
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'amount', label: 'Importe', sortable: true, numeric: true },
]

function openVirtual(world: TablesWorld, rows: Record<string, unknown>[]) {
  world.virtual = mount(NebulaVirtualTable, {
    props: { columns: virtualColumns, rows, rowKey: 'id', ariaLabel: 'Movimientos', height: 400, rowHeight: 40 },
    attachTo: document.body,
  })
}

const rowsOf = (count: number) => Array.from({ length: count }, (_, index) => ({ id: index + 1, name: `Fila ${index + 1}`, amount: index }))

Given('una tabla virtualizada con {int} filas', function (this: TablesWorld, count: number) {
  openVirtual(this, rowsOf(count))
})

Given('una tabla virtualizada con datos hostiles', function (this: TablesWorld) {
  openVirtual(this, [
    { id: 1, name: '<img src=x onerror=alert(1)>', amount: NaN },
    { id: 1, name: null, amount: Infinity },
    { id: 3, name: 'x'.repeat(300), amount: undefined },
  ])
})

When('se pulsa Ctrl+End en la tabla virtualizada', async function (this: TablesWorld) {
  const head = this.virtual!.get('[data-cell="0-0"]')
  head.element.focus()
  await head.trigger('keydown', { key: 'End', ctrlKey: true, bubbles: true })
  await flush()
})

When('se pulsa el encabezado {string} de la tabla virtualizada', async function (this: TablesWorld, label: string) {
  const button = this.virtual!.findAll('.sort').find((item) => item.text() === label)
  assert.ok(button)
  await button.trigger('click')
})

Then('la tabla virtualizada pinta como máximo {int} filas de datos', function (this: TablesWorld, limit: number) {
  const count = this.virtual!.findAll('.item').length
  assert.ok(count > 0 && count <= limit, `se pintaron ${count} filas`)
})

Then('la tabla virtualizada declara {int} filas en total', function (this: TablesWorld, total: number) {
  assert.equal(this.virtual!.get('[role="grid"]').attributes('aria-rowcount'), String(total))
})

Then('la tabla virtualizada muestra el texto {string}', function (this: TablesWorld, text: string) {
  assert.equal(this.virtual!.get('.empty').text(), text)
})

Then('la tabla virtualizada no muestra {string}', function (this: TablesWorld, text: string) {
  assert.ok(!this.virtual!.text().includes(text))
})

Then('la tabla virtualizada no contiene imágenes', function (this: TablesWorld) {
  assert.equal(this.virtual!.findAll('img').length, 0)
})

Then('la celda enfocada está en la fila {int}', function (this: TablesWorld, row: number) {
  const active = document.activeElement as HTMLElement
  assert.equal(active.parentElement?.getAttribute('aria-rowindex'), String(row))
})

Then('la tabla virtualizada emitió el orden {string} {string}', function (this: TablesWorld, key: string, dir: string) {
  assert.deepEqual(this.virtual!.emitted('update:sort')?.at(-1), [{ key, dir }])
})

const salesOf = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ year: 2026, month: index % 2 === 0 ? 'Ene' : 'Feb', region: 'Norte', amount: (index + 1) * 10 }))

function openPivot(world: TablesWorld, rows: Record<string, unknown>[], extra: Record<string, unknown> = {}) {
  world.pivot = mount(NebulaPivotTable, {
    props: { rows, rowFields: ['region'], colFields: ['month'], valueField: 'amount', ...extra },
    attachTo: document.body,
  })
}

Given('una tabla dinámica con {int} ventas', function (this: TablesWorld, count: number) {
  openPivot(this, salesOf(count))
})

Given('una tabla dinámica con valores no numéricos', function (this: TablesWorld) {
  openPivot(this, [
    { region: 'A', month: 'x', amount: NaN },
    { region: 'A', month: 'x', amount: 'abc' },
    { region: 'B', month: 'y', amount: Infinity },
  ])
})

Given('una tabla dinámica con {int} ventas y columnas por año y mes', function (this: TablesWorld, count: number) {
  openPivot(this, salesOf(count), { colFields: ['year', 'month'] })
})

Given('una tabla dinámica con {int} columnas distintas', function (this: TablesWorld, count: number) {
  openPivot(
    this,
    Array.from({ length: count }, (_, index) => ({ region: 'A', month: `m${index}`, amount: 1 })),
  )
})

When('se cambia la operación de la tabla dinámica a {string}', async function (this: TablesWorld, aggregate: string) {
  await this.pivot!.setProps({ aggregate })
})

Then('la tabla dinámica muestra el texto {string}', function (this: TablesWorld, text: string) {
  assert.equal(this.pivot!.get('.empty').text(), text)
})

Then('la tabla dinámica no pinta fila de totales', function (this: TablesWorld) {
  assert.equal(this.pivot!.findAll('tfoot').length, 0)
})

Then('la tabla dinámica no muestra {string}', function (this: TablesWorld, text: string) {
  assert.ok(!this.pivot!.text().includes(text))
})

Then('la primera celda numérica de la tabla dinámica es {string}', function (this: TablesWorld, text: string) {
  assert.equal(this.pivot!.get('tbody td.n-num').text(), text)
})

Then('la tabla dinámica tiene la cabecera {string}', function (this: TablesWorld, text: string) {
  assert.ok(this.pivot!.findAll('thead th').some((cell) => cell.text() === text))
})

Then('la tabla dinámica reporta el error {string}', function (this: TablesWorld, reason: string) {
  assert.deepEqual(this.pivot!.emitted('error')?.[0], [reason])
})

const gridColumns: LineColumn[] = [
  { key: 'desc', label: 'Descripción', required: true },
  { key: 'qty', label: 'Cantidad', type: 'number', required: true, total: true },
  { key: 'price', label: 'Precio', type: 'number', required: true },
  { key: 'sub', label: 'Subtotal', compute: (row) => (Number(row.qty) || 0) * (Number(row.price) || 0), total: true, format: 'money' },
]

let nextId = 100

function openGrid(world: TablesWorld, rows: LineRow[]) {
  const model = ref<LineRow[]>(rows)
  world.gridRows = model
  world.added = 0
  const Host = defineComponent({
    setup: () => () =>
      h(NebulaEditableLineGrid, {
        modelValue: model.value,
        'onUpdate:modelValue': (value: LineRow[]) => (model.value = value),
        onAddLine: () => (world.added = (world.added ?? 0) + 1),
        rowKey: 'id',
        columns: gridColumns,
        newRow: () => ({ id: ++nextId, desc: 'Nuevo', qty: 1, price: 1 }),
      }),
  })
  world.grid = mount(Host, { attachTo: document.body })
}

const validRows = (count: number): LineRow[] => Array.from({ length: count }, (_, index) => ({ id: index + 1, desc: 'Tornillos', qty: 2 + index, price: 10 }))

Given('una rejilla de renglones con un renglón sin descripción', function (this: TablesWorld) {
  openGrid(this, [{ id: 1, desc: '', qty: 1, price: 1 }])
})

Given('una rejilla de renglones con un renglón de cantidad {int}', function (this: TablesWorld, qty: number) {
  openGrid(this, [{ id: 1, desc: 'x', qty, price: 1 }])
})

Given('una rejilla de renglones con {int} renglones válidos', function (this: TablesWorld, count: number) {
  openGrid(this, validRows(count))
})

const gridCell = (world: TablesWorld, row: number, col: number) => world.grid!.get(`[data-cell="${row}-${col}"]`)

When('se quita el renglón {int} de la rejilla', async function (this: TablesWorld, row: number) {
  await gridCell(this, row - 1, gridColumns.length).trigger('click')
  await flush()
})

When('se agrega un renglón a la rejilla', async function (this: TablesWorld) {
  const add = this.grid!.findAll('button').find((button) => button.text().includes('Agregar renglón'))
  assert.ok(add)
  await add.trigger('click')
  await flush()
})

When('se edita la descripción {int} de la rejilla con {string} y se pulsa Escape', async function (this: TablesWorld, row: number, text: string) {
  const cell = gridCell(this, row, 0)
  cell.element.focus()
  await cell.trigger('keydown', { key: 'Enter', bubbles: true })
  await flush()
  const input = this.grid!.get(`[data-cell="${row}-0"] input`)
  await input.setValue(text)
  await input.trigger('keydown', { key: 'Escape', bubbles: true })
  await flush()
})

When('se escribe la cantidad {int} en el renglón {int} de la rejilla', async function (this: TablesWorld, qty: number, row: number) {
  await gridCell(this, row - 1, 1).trigger('click')
  await flush()
  const input = this.grid!.get(`[data-cell="${row - 1}-1"] input`)
  await input.setValue(String(qty))
  await input.trigger('blur')
  await flush()
})

Then('la celda {int} {int} de la rejilla está marcada como inválida', function (this: TablesWorld, row: number, col: number) {
  assert.equal(gridCell(this, row, col).attributes('aria-invalid'), 'true')
})

Then('la celda {int} {int} de la rejilla muestra {string}', function (this: TablesWorld, row: number, col: number, text: string) {
  assert.ok(gridCell(this, row, col).text().includes(text))
})

Then('el foco de la rejilla está en «Agregar renglón»', function (this: TablesWorld) {
  const add = this.grid!.findAll('button').find((button) => button.text().includes('Agregar renglón'))
  assert.equal(document.activeElement, add!.element)
})

Then('la rejilla tiene {int} renglones', function (this: TablesWorld, count: number) {
  assert.equal(this.gridRows!.value.length, count)
})

Then('la rejilla emitió el aviso de renglón agregado', function (this: TablesWorld) {
  assert.equal(this.added, 1)
})

Then('la descripción {int} de la rejilla vale {string}', function (this: TablesWorld, row: number, text: string) {
  assert.equal(this.gridRows!.value[row].desc, text)
})

Then('los editores de la rejilla son inertes y hay una sola celda con tabulador', function (this: TablesWorld) {
  const editors = this.grid!.findAll('.editor')
  assert.ok(editors.length > 0)
  assert.ok(editors.every((editor) => (editor.element as HTMLElement).inert === true || editor.attributes('inert') !== undefined))
  assert.equal(this.grid!.findAll('.n-lg [tabindex="0"]').length, 1)
})

Then('el subtotal del renglón {int} de la rejilla es {string}', function (this: TablesWorld, row: number, text: string) {
  assert.equal(gridCell(this, row - 1, 3).text(), text)
})

Then('el total de la rejilla es {string}', function (this: TablesWorld, text: string) {
  const cells = this.grid!.findAll('.foot [role="gridcell"]')
  assert.equal(cells[3].text(), text)
})
