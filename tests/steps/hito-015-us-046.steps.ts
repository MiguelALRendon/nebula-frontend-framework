import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaCommentThread from '../../packages/ui/src/components/NebulaCommentThread.vue'
import NebulaFileUpload from '../../packages/ui/src/components/NebulaFileUpload.vue'

interface ThreadWorld {
  thread: VueWrapper
}

const AT = '2026-12-04T15:30:00'
const MENTIONS = [{ id: 'luis', label: 'Luis Gómez' }]

After({ tags: '@hilo-us046' }, function (this: ThreadWorld) {
  this.thread?.unmount()
  document.body.innerHTML = ''
})

const open = (world: ThreadWorld, props: Record<string, unknown>) => {
  world.thread = mount(NebulaCommentThread, { props: { comments: [], ...props }, attachTo: document.body })
}
const field = (world: ThreadWorld, index: number) => world.thread.findAll('textarea')[index]
const write = async (world: ThreadWorld, index: number, text: string) => {
  const element = field(world, index).element as HTMLTextAreaElement
  element.value = text
  element.setSelectionRange(text.length, text.length)
  await field(world, index).trigger('input')
}
const sample = (count: number) => Array.from({ length: count }, (_, index) => ({ id: index + 1, author: 'Ana Pérez', at: AT, body: `Comentario ${index + 1}` }))

Given('un hilo con {int} comentarios', function (this: ThreadWorld, count: number) {
  open(this, { comments: sample(count) })
})

Given('un hilo con un comentario que dice {string}', function (this: ThreadWorld, body: string) {
  open(this, { comments: [{ id: 1, author: 'Ana Pérez', at: AT, body }], mentions: MENTIONS })
})

Given('un hilo con un comentario huérfano', function (this: ThreadWorld) {
  open(this, { comments: [{ id: 1, author: 'Ana Pérez', at: AT, body: 'x', parentId: 'no-existe' }] })
})

Given('un hilo con los adjuntos desactivados', function (this: ThreadWorld) {
  open(this, { attachments: false, comments: [{ id: 1, author: 'A', at: AT, body: 'x', attachments: [{ id: 1, name: 'a.pdf' }] }] })
})

Given('un hilo con el borrador {string}', function (this: ThreadWorld, draft: string) {
  open(this, { modelValue: draft })
})

Given('un hilo con opciones de mención {string}', function (this: ThreadWorld, labels: string) {
  const ids: Record<string, string> = { 'Mario Paz': 'mario', 'María Gil': 'maria' }
  open(this, { mentionOptions: labels.split(',').map((label) => ({ id: ids[label], label })) })
})

When('se envía el comentario nuevo con el texto {string}', async function (this: ThreadWorld, text: string) {
  await write(this, this.thread.findAll('textarea').length - 1, text)
  await this.thread.find('.new .actions button').trigger('click')
})

When('se elige el archivo {string}', function (this: ThreadWorld, name: string) {
  this.thread.findComponent(NebulaFileUpload).vm.$emit('select', [new File(['x'], name)])
})

When('el padre cambia el borrador a {string}', async function (this: ThreadWorld, draft: string) {
  await this.thread.setProps({ modelValue: draft })
})

When('se escribe {string} en el campo nuevo', async function (this: ThreadWorld, text: string) {
  await write(this, 0, text)
})

When('se pulsan las teclas {string}', async function (this: ThreadWorld, keys: string) {
  for (const key of keys.split(',')) await field(this, 0).trigger('keydown', { key })
  await flushPromises()
})

When('se abre la respuesta al comentario {int} y se envía con el texto {string}', async function (this: ThreadWorld, id: number, text: string) {
  await this.thread.find(`[data-reply="${id}"]`).trigger('click')
  await write(this, 0, text)
  await this.thread.find('.reply-form .actions button').trigger('click')
})

Then('el hilo no emitió el evento {string}', function (this: ThreadWorld, name: string) {
  assert.equal(this.thread.emitted(name), undefined)
})

Then('el hilo muestra {int} menciones y el cuerpo dice {string}', function (this: ThreadWorld, count: number, body: string) {
  assert.equal(this.thread.findAll('.mention').length, count)
  assert.equal(this.thread.find('.body').text(), body)
})

Then('el hilo tiene {int} comentarios en la raíz y {int} respuestas', function (this: ThreadWorld, roots: number, replies: number) {
  assert.equal(this.thread.findAll('ul.comments > li').length, roots)
  assert.equal(this.thread.findAll('ul.replies > li').length, replies)
})

Then('el hilo no tiene selector de archivos ni lista de adjuntos', function (this: ThreadWorld) {
  assert.equal(this.thread.find('input[type="file"]').exists(), false)
  assert.equal(this.thread.find('.files').exists(), false)
})

Then('el hilo emitió {string} con {string} y la lista de adjuntos sigue vacía', function (this: ThreadWorld, name: string, file: string) {
  const emitted = this.thread.emitted(name) as File[][]
  assert.equal(emitted.length, 1)
  assert.equal(emitted[0][0].name, file)
  assert.equal(this.thread.findAll('.fu-row').length, 0)
})

Then('el campo nuevo contiene {string}', function (this: ThreadWorld, text: string) {
  assert.equal((field(this, this.thread.findAll('textarea').length - 1).element as HTMLTextAreaElement).value, text)
})

Then('el hilo emitió {string} con {string} y el campo nuevo contiene {string}', function (this: ThreadWorld, name: string, query: string, text: string) {
  assert.deepEqual(this.thread.emitted(name), [[query]])
  assert.equal((field(this, 0).element as HTMLTextAreaElement).value, text)
})

Then('el hilo emitió el evento {string} con el padre {int} y el texto {string}', function (this: ThreadWorld, name: string, parent: number, text: string) {
  assert.deepEqual(this.thread.emitted(name), [[parent, text]])
})

Then('el hilo emitió el evento {string} con el texto {string}', function (this: ThreadWorld, name: string, text: string) {
  assert.deepEqual(this.thread.emitted(name), [[text, []]])
})
