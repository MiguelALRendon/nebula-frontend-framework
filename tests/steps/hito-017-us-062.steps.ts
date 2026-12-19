import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaFlowEditor from '../../packages/ui/src/components/NebulaFlowEditor.vue'
import NebulaRichTextEditor from '../../packages/ui/src/components/NebulaRichTextEditor.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'
import { flowLoader } from '../../packages/ui/src/utils/lazy/flow'
import { richTextLoader } from '../../packages/ui/src/utils/lazy/richText'
import type { FlowLibrary, FlowModel } from '../../packages/ui/src/utils/flowTypes'
import type { RichTextLibrary } from '../../packages/ui/src/utils/richTextTypes'
import { FakeEditor, fakeLibrary } from '../../packages/ui/tests/support/fakeTiptap'
import { FakeVueFlow, fakeFlowLibrary } from '../../packages/ui/tests/support/fakeFlow'

interface EditorsWorld {
  text?: VueWrapper
  flow?: VueWrapper
  reachable?: string[]
}

const originalRich = richTextLoader.load
const originalFlow = flowLoader.load

After({ tags: '@editores-us062' }, function (this: EditorsWorld) {
  this.text?.unmount()
  this.flow?.unmount()
  richTextLoader.load = originalRich
  flowLoader.load = originalFlow
  FakeEditor.reset()
  setLocale('es')
  document.body.innerHTML = ''
})

const stubRich = () => {
  FakeEditor.reset()
  richTextLoader.load = () => Promise.resolve(fakeLibrary as unknown as RichTextLibrary)
}
const stubFlow = () => {
  flowLoader.load = () => Promise.resolve(fakeFlowLibrary as unknown as FlowLibrary)
}

async function openText(world: EditorsWorld, props: Record<string, unknown>) {
  stubRich()
  world.text = mount(NebulaRichTextEditor, { props: { label: 'Notas', ...props }, attachTo: document.body })
  await flushPromises()
}

const nodesOf = (...ids: string[]): FlowModel['nodes'] => ids.map((id, index) => ({ id, label: id.toUpperCase(), position: { x: index * 100, y: 0 } }))

async function openFlow(world: EditorsWorld, ids: string[], connected = false) {
  stubFlow()
  const edges = connected ? [{ id: 'e', source: ids[0], target: ids[1] }] : []
  world.flow = mount(NebulaFlowEditor, { props: { modelValue: { nodes: nodesOf(...ids), edges }, label: 'Flujo' }, attachTo: document.body })
  await flushPromises()
}

const editor = () => FakeEditor.instances[FakeEditor.instances.length - 1]
const lastModel = (world: EditorsWorld) => world.flow!.emitted('update:modelValue')?.at(-1)?.[0] as FlowModel
const flowErrors = (world: EditorsWorld) => (world.flow!.emitted('error') ?? []).map((entry) => entry[0])

Given('un editor de texto con el contenido {string}', async function (this: EditorsWorld, html: string) {
  await openText(this, { modelValue: html })
})

Given('un editor de texto deshabilitado', async function (this: EditorsWorld) {
  await openText(this, { modelValue: '<p>x</p>', disabled: true })
})

Given('un editor de texto en inglés', async function (this: EditorsWorld) {
  setLocale('en')
  await openText(this, { modelValue: '' })
})

Given('un editor de texto cuya biblioteca no carga', async function (this: EditorsWorld) {
  richTextLoader.load = () => Promise.reject(new Error('sin red'))
  this.text = mount(NebulaRichTextEditor, { props: { label: 'Notas' }, attachTo: document.body })
  await flushPromises()
})

Given('un editor de flujos con los nodos {string} y {string}', async function (this: EditorsWorld, first: string, second: string) {
  await openFlow(this, [first, second])
})

Given('un editor de flujos con los nodos {string} y {string} conectados', async function (this: EditorsWorld, first: string, second: string) {
  await openFlow(this, [first, second], true)
})

Given('un editor de flujos cuya biblioteca no carga', async function (this: EditorsWorld) {
  flowLoader.load = () => Promise.reject(new Error('sin red'))
  this.flow = mount(NebulaFlowEditor, { props: { modelValue: { nodes: nodesOf('a'), edges: [] } }, attachTo: document.body })
  await flushPromises()
})

Given('el módulo del botón importado sin montar', function (this: EditorsWorld) {
  const seen = new Set<string>()
  const walk = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    for (const [, spec] of readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
      const base = resolve(dirname(file), spec)
      const target = ['', '.ts', '.vue', '/index.ts'].map((ext) => base + ext).find((candidate) => existsSync(candidate) && !candidate.endsWith('/'))
      if (target && /\.(ts|vue)$/.test(target)) walk(target)
    }
  }
  walk(resolve('packages/ui/src/components/NebulaButton.vue'))
  this.reachable = [...seen]
})

When('se escribe la dirección {string} en la fila de enlace y se aplica', async function (this: EditorsWorld, url: string) {
  const view = this.text!
  await view.get('[data-tool="link"]').trigger('click')
  await flushPromises()
  await view.get('.link-row input').setValue(url)
  await view.get('.link-row button').trigger('click')
  await flushPromises()
})

When('se pulsa el botón de negrita', async function (this: EditorsWorld) {
  await this.text!.get('[data-tool="bold"]').trigger('click')
})

When('se conecta el nodo {string} con el nodo {string}', async function (this: EditorsWorld, source: string, target: string) {
  this.flow!.getComponent(FakeVueFlow).vm.$emit('connect', { source, target })
  await flushPromises()
})

When('se pulsa Supr sobre el nodo {string}', async function (this: EditorsWorld, id: string) {
  await this.flow!.get(`.vue-flow__node[data-id="${id}"]`).trigger('keydown', { key: 'Delete' })
})

When('se pulsa el botón {string}', async function (this: EditorsWorld, name: string) {
  const button = this.flow!.findAll('button').find((item) => item.text() === name)
  assert.ok(button, name)
  await button.trigger('click')
})

When('se elige el nodo {string} y se pulsa {string}', async function (this: EditorsWorld, id: string, name: string) {
  await this.flow!.get(`.vue-flow__node[data-id="${id}"]`).trigger('click')
  await flushPromises()
  const button = this.flow!.findAll('button').find((item) => item.text() === name)
  assert.ok(button, name)
  await button.trigger('click')
})

When('se pulsa {string} y se hace clic en el nodo {string}', async function (this: EditorsWorld, name: string, id: string) {
  const button = this.flow!.findAll('button').find((item) => item.text() === name)
  assert.ok(button, name)
  await button.trigger('click')
  await this.flow!.get(`.vue-flow__node[data-id="${id}"]`).trigger('click')
})

Then('el editor recibió el contenido {string}', function (this: EditorsWorld, html: string) {
  assert.equal(editor().options.content, html)
})

Then('el editor reporta el error {string}', function (this: EditorsWorld, reason: string) {
  assert.deepEqual(this.text!.emitted('error'), [[reason]])
})

Then('el editor no creó ningún enlace', function () {
  assert.equal(
    editor().calls.some((call) => call.startsWith('setLink')),
    false,
  )
})

Then('el editor creó el enlace {string}', function (this: EditorsWorld, href: string) {
  assert.ok(editor().calls.includes(`setLink:{"href":"${href}"}`))
})

Then('el editor no es editable', function () {
  assert.equal(editor().editable, false)
})

Then('los botones de la barra están deshabilitados', function (this: EditorsWorld) {
  const buttons = this.text!.findAll('[data-tool]')
  assert.equal(buttons.length, 10)
  assert.equal(
    buttons.every((button) => button.attributes('disabled') !== undefined),
    true,
  )
})

Then('el editor ejecutó el comando de negrita', function () {
  assert.deepEqual(editor().calls, ['focus', 'toggleBold', 'run'])
})

Then('el editor muestra la alerta {string}', function (this: EditorsWorld, text: string) {
  assert.equal(this.text!.get('[role="alert"]').text(), text)
})

Then('el flujo muestra la alerta {string}', function (this: EditorsWorld, text: string) {
  assert.equal(this.flow!.get('[role="alert"]').text(), text)
})

Then('el flujo reporta el error {string}', function (this: EditorsWorld, reason: string) {
  assert.deepEqual(flowErrors(this), [reason])
})

Then('el flujo no emitió cambios', function (this: EditorsWorld) {
  assert.equal(this.flow!.emitted('update:modelValue'), undefined)
})

Then('el flujo emitió {int} nodos y {int} aristas', function (this: EditorsWorld, nodes: number, edges: number) {
  const model = lastModel(this)
  assert.deepEqual([model.nodes.length, model.edges.length], [nodes, edges])
})

Then('el flujo emitió la arista de {string} a {string}', function (this: EditorsWorld, source: string, target: string) {
  assert.deepEqual(lastModel(this).edges, [{ id: `${source}->${target}`, source, target }])
})

Then('las fuentes alcanzables desde el botón no mencionan Tiptap ni Vue Flow', function (this: EditorsWorld) {
  assert.ok(this.reachable!.length > 3)
  const offenders = this.reachable!.filter((file) => /@tiptap|@vue-flow/.test(readFileSync(file, 'utf8')))
  assert.deepEqual(offenders, [])
})

Then('el botón de negrita se llama {string}', function (this: EditorsWorld, name: string) {
  assert.equal(this.text!.get('[data-tool="bold"]').attributes('aria-label'), name)
})

Then('un editor de flujos en inglés tiene el botón {string}', async function (this: EditorsWorld, name: string) {
  await openFlow(this, ['a'])
  assert.ok(this.flow!.findAll('button').some((button) => button.text() === name))
})
