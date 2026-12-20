import assert from 'node:assert/strict'
import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaQueryBuilder from '../../packages/ui/src/components/NebulaQueryBuilder.vue'
import NebulaSelect from '../../packages/ui/src/components/NebulaSelect.vue'
import { isGroup, type QueryField, type QueryGroup, type QueryNode } from '../../packages/ui/src/utils/queryTree'
import { registerRegion } from '../../packages/ui/src/utils/region'
import { nextFrame } from './frame'

interface QueryWorld {
  view?: VueWrapper
}

registerRegion({ id: 'test-de-us018', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const fields: QueryField[] = [
  { key: 'client', label: 'Cliente', type: 'text' },
  { key: 'amount', label: 'Monto', type: 'number' },
  { key: 'state', label: 'Estado', type: 'enum', options: [{ value: 'on', label: 'Activo' }] },
]

const realObserver = globalThis.ResizeObserver
let containerWidth = 1024

const viewport = (width: number) => (window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })

const group = (id: string, ...children: QueryNode[]): QueryGroup => ({ id, combinator: 'and', children })
const amount = (value: number) => group('g0', { id: 'c1', field: 'amount', operator: 'eq', value })

async function render(world: QueryWorld, query: QueryGroup, extra: Record<string, unknown> = {}) {
  world.view = mount(NebulaQueryBuilder, {
    attachTo: document.body,
    props: { modelValue: query, fields, ...extra, 'onUpdate:modelValue': (next: QueryGroup) => void world.view!.setProps({ modelValue: next }) },
  })
  await nextTick()
  await nextFrame()
}

const lastQuery = (world: QueryWorld) => world.view!.emitted<[QueryGroup]>('update:modelValue')!.at(-1)![0]
const shape = (node: QueryNode): string => (isGroup(node) ? `${node.combinator}(${node.children.map(shape).join(',')})` : node.field)

async function inPanel(selector: string) {
  document.body.querySelector<HTMLElement>(`.modal-panel ${selector}`)!.click()
  await nextTick()
}

Before({ tags: '@consultas' }, function () {
  containerWidth = 1024
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: (entries: { contentRect: { width: number } }[]) => void) {}
    observe() {
      this.callback([{ contentRect: { width: containerWidth } }])
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

After({ tags: '@consultas' }, function (this: QueryWorld) {
  this.view?.unmount()
  globalThis.ResizeObserver = realObserver
  viewport(1024)
})

Given('un constructor de consultas vacío', async function (this: QueryWorld) {
  await render(this, group('g0'))
})

Given('un constructor de consultas con cuatro niveles de grupos', async function (this: QueryWorld) {
  await render(this, group('g0', group('g1', group('g2', group('g3')))))
})

Given('un constructor de consultas con el monto {int}', async function (this: QueryWorld, value: number) {
  await render(this, amount(value))
})

Given(
  'un constructor de consultas en una pantalla de {int} px y un contenedor de {int} px',
  async function (this: QueryWorld, screen: number, container: number) {
    viewport(screen)
    containerWidth = container
    await render(this, group('g0'))
  },
)

Given(
  'un constructor de consultas alemán con el monto {float} en un contenedor de {int} px',
  async function (this: QueryWorld, value: number, container: number) {
    containerWidth = container
    await render(this, amount(value), { region: 'test-de-us018' })
  },
)

When('se cambia el campo de la condición de consulta a {string}', async function (this: QueryWorld, key: string) {
  const subject = this.view!.findAllComponents(NebulaSelect).find((select) => select.classes().includes('subject'))!
  subject.vm.$emit('update:modelValue', key)
  await nextTick()
})

When('se agrega una condición en el panel de consulta y se cancela', async function (this: QueryWorld) {
  await this.view!.find('button.edit').trigger('click')
  await nextFrame()
  await inPanel('button.add-condition')
  await inPanel('button.cancel')
})

When('se agrega una condición y un grupo {string} con dos condiciones', async function (this: QueryWorld, combinator: string) {
  await this.view!.find('button.add-condition').trigger('click')
  await this.view!.find('button.add-group').trigger('click')
  const inner = () => this.view!.findAll('.group')[1]
  const option = inner()
    .findAll('[role=radio]')
    .find((radio) => radio.text().includes(`(${combinator})`))!
  await option.trigger('click')
  await inner().find('button.add-condition').trigger('click')
  await inner().find('button.add-condition').trigger('click')
})

Then('el grupo de consulta {string} no permite agregar grupos', function (this: QueryWorld, path: string) {
  const target = this.view!.find(`[role=group][aria-label^="Grupo ${path},"]`)
  assert.notEqual(target.find('button.add-group').attributes('disabled'), undefined)
})

Then('el constructor de consultas no ofrece quitar grupos', function (this: QueryWorld) {
  assert.equal(this.view!.find('button.remove-group').exists(), false)
})

Then('la condición de consulta queda como {string} sin valor', function (this: QueryWorld, expected: string) {
  const [node] = lastQuery(this).children
  assert.ok(!isGroup(node))
  assert.equal(`${node.field} ${node.operator}`, expected)
  assert.equal(node.value, null)
})

Then('el constructor de consultas se presenta como {string}', async function (this: QueryWorld, form: string) {
  const edit = this.view!.find('button.edit')
  assert.equal(edit.exists(), form !== 'en línea')
  if (form === 'en línea') return
  await edit.trigger('click')
  await nextFrame()
  const layer = document.body.querySelector('.modal-panel')!.closest('.panel-layer')!
  assert.ok(layer.classList.contains(form === 'completa' ? 'full' : 'popup'))
})

Then('el constructor de consultas no avisa cambios', function (this: QueryWorld) {
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('el resumen de la consulta dice {string}', function (this: QueryWorld, text: string) {
  assert.equal(this.view!.find('.summary .text').text(), text)
})

Then('la consulta resultante es {string}', function (this: QueryWorld, expected: string) {
  assert.equal(shape(lastQuery(this)), expected)
})
