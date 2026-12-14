import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaProvider from '../../packages/ui/src/components/NebulaProvider.vue'
import { confirm, prompt, resetDialogs } from '../../packages/ui/src/stores/dialogs'

interface DialogWorld {
  app: VueWrapper
  answers: string[]
  answer: string
}

async function settle(): Promise<void> {
  for (let turn = 0; turn < 3; turn += 1) {
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')!
const push = async (selector: string) => {
  await settle()
  dialog().querySelector<HTMLElement>(selector)!.click()
  await settle()
}
const askName = (world: DialogWorld, title: string) => {
  prompt({ title, validate: (value) => (value ? null : 'Requerido') }).then((value) => (world.answer = String(value)))
}

After({ tags: '@dialogos-servicio' }, async function (this: DialogWorld) {
  resetDialogs()
  await settle()
  this.app?.unmount()
  document.body.innerHTML = ''
})

Given('una aplicación con los diálogos de servicio montados', function (this: DialogWorld) {
  this.answers = []
  this.app = mount(NebulaProvider, { props: { ambient: false }, attachTo: document.body, global: { stubs: { transition: false } } })
})

When('se piden las confirmaciones {string} y {string}', function (this: DialogWorld, first: string, second: string) {
  for (const title of [first, second]) confirm({ title }).then((value) => this.answers.push(`${title}: ${value}`))
})

When('la persona acepta y después cancela', async function (this: DialogWorld) {
  await push('.accept')
  await push('.cancel')
})

When('se piden confirmar {string} y la persona pulsa Escape', async function (this: DialogWorld, title: string) {
  confirm({ title }).then((value) => (this.answer = String(value)))
  await settle()
  document.activeElement!.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await settle()
})

When('se piden confirmar {string} y la persona acepta', async function (this: DialogWorld, title: string) {
  confirm({ title }).then((value) => (this.answer = String(value)))
  await push('.accept')
})

When('se pide el dato obligatorio {string} y se envía vacío', async function (this: DialogWorld, title: string) {
  askName(this, title)
  await settle()
  dialog()
    .querySelector('form')!
    .dispatchEvent(new window.Event('submit', { cancelable: true }))
  await settle()
})

When('se pide el dato obligatorio {string} y la persona cancela', async function (this: DialogWorld, title: string) {
  askName(this, title)
  await push('.cancel')
})

Then('las respuestas llegan en el orden {string}', function (this: DialogWorld, expected: string) {
  assert.equal(this.answers.join(', '), expected)
})

Then('la respuesta del servicio es {string}', function (this: DialogWorld, expected: string) {
  assert.equal(this.answer, expected)
})

Then('el diálogo sigue abierto con el mensaje {string}', function (this: DialogWorld, message: string) {
  assert.equal(this.answer, undefined)
  assert.ok(dialog().textContent!.includes(message))
})
