import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaDescriptionList from '../../packages/ui/src/components/NebulaDescriptionList.vue'
import NebulaList, { type ListItemData } from '../../packages/ui/src/components/NebulaList.vue'
import NebulaListItem from '../../packages/ui/src/components/NebulaListItem.vue'

interface ListWorld {
  view?: VueWrapper
}

const clients: ListItemData[] = [
  { id: 'a', title: 'Norte' },
  { id: 'b', title: 'Sur' },
  { id: 'c', title: 'Centro', disabled: true },
]

const viewport = (width: number) => (window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })

function renderList(world: ListWorld, items: ListItemData[], selectable: 'none' | 'multiple' = 'none') {
  world.view = mount(NebulaList, {
    props: {
      items,
      selectable,
      label: 'Clientes',
      'onUpdate:modelValue': (ids: string[]) => void world.view!.setProps({ modelValue: ids }),
    },
  })
}

After({ tags: '@listas' }, function (this: ListWorld) {
  this.view?.unmount()
  viewport(1024)
})

Given('una lista de clientes seleccionable con la fila {string} deshabilitada', function (this: ListWorld, id: string) {
  renderList(
    this,
    clients.map((client) => ({ ...client, disabled: client.id === id })),
    'multiple',
  )
})

Given('una lista de clientes con el sub-estado {string}', function (this: ListWorld, status: string) {
  renderList(this, [{ id: 'a', title: 'Norte', status }])
})

Given('una lista de clientes sin elementos', function (this: ListWorld) {
  renderList(this, [])
})

Given('una fila de pedido con avatar, subtítulo, meta {int} y una acción', function (this: ListWorld, meta: number) {
  this.view = mount(NebulaListItem, {
    props: { title: 'Pedido', subtitle: 'Norte', meta },
    slots: { avatar: '<i class="avatar">N</i>', actions: '<button>Editar</button>' },
  })
})

Given('una lista de descripción de {int} columnas en una pantalla de {int} px', function (this: ListWorld, columns: number, width: number) {
  viewport(width)
  this.view = mount(NebulaDescriptionList, { props: { items: [{ term: 'Cliente', value: 'Norte' }], columns: columns as 1 | 2 | 3 } })
})

When('se hace clic en la fila de cliente {string}', async function (this: ListWorld, id: string) {
  await this.view!.find(`li[data-id="${id}"]`).trigger('click')
})

Then('la lista de clientes no avisa selección', function (this: ListWorld) {
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('la lista de clientes muestra {int} filas y ningún estado', function (this: ListWorld, total: number) {
  assert.equal(this.view!.findAll('li').length, total)
  assert.equal(this.view!.find('.li-status').exists(), false)
})

Then('la lista de clientes dice {string}', function (this: ListWorld, text: string) {
  assert.equal(this.view!.text(), text)
})

Then('la fila de pedido muestra avatar, subtítulo, meta tabular y acción', function (this: ListWorld) {
  assert.equal(this.view!.find('.li-avatar .avatar').exists(), true)
  assert.equal(this.view!.find('.li-subtitle').text(), 'Norte')
  assert.equal(this.view!.find('.li-meta.n-num').text(), '12')
  assert.equal(this.view!.find('.li-actions button').exists(), true)
})

Then('la lista de descripción usa {int} columnas', function (this: ListWorld, columns: number) {
  assert.equal((this.view!.element as HTMLElement).style.getPropertyValue('--cols'), String(columns))
})

Then('la selección de clientes es {string}', function (this: ListWorld, expected: string) {
  assert.equal((this.view!.emitted<[string[]]>('update:modelValue')!.at(-1)![0] as string[]).join(','), expected)
})
