import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaMultiSelect from '../../packages/ui/src/components/NebulaMultiSelect.vue'
import NebulaTagInput from '../../packages/ui/src/components/NebulaTagInput.vue'

interface MultiWorld {
  tags?: VueWrapper
  multi?: VueWrapper
}

const csv = (text: string) => text.split(',').filter(Boolean)
const settle = async (wrapper: VueWrapper) => {
  for (let index = 0; index < 4; index += 1) await wrapper.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const OPTIONS = [
  { value: 'alv', label: 'Álvaro' },
  { value: 'mar', label: 'María' },
  { value: 'mat', label: 'Mateo' },
]

After({ tags: '@multiples' }, function (this: MultiWorld) {
  this.tags?.unmount()
  this.multi?.unmount()
  document.body.innerHTML = ''
})

function buildTags(world: MultiWorld, value: string[], extra: Record<string, unknown> = {}) {
  world.tags?.unmount()
  world.tags = mount(NebulaTagInput, {
    props: {
      label: 'Etiquetas',
      modelValue: value,
      'onUpdate:modelValue': (next: unknown) => void world.tags!.setProps({ modelValue: next as string[] }),
      ...extra,
    },
    attachTo: document.body,
  })
}

function buildMulti(world: MultiWorld, value: string[], extra: Record<string, unknown> = {}) {
  world.multi?.unmount()
  world.multi = mount(NebulaMultiSelect, {
    props: {
      label: 'Personas',
      options: OPTIONS,
      modelValue: value,
      'onUpdate:modelValue': (next: unknown) => void world.multi!.setProps({ modelValue: next as string[] }),
      ...extra,
    },
    attachTo: document.body,
  })
}

async function pasteText(world: MultiWorld, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  world.tags!.find('input').element.dispatchEvent(event)
  await settle(world.tags!)
}

Given('un campo de etiquetas vacío', function (this: MultiWorld) {
  buildTags(this, [])
})

Given('un campo de etiquetas con {string}', function (this: MultiWorld, value: string) {
  buildTags(this, csv(value))
})

Given('un campo de etiquetas con {string} y máximo {int}', function (this: MultiWorld, value: string, max: number) {
  buildTags(this, csv(value), { max })
})

When('se pegan {int} etiquetas separadas por coma', async function (this: MultiWorld, count: number) {
  await pasteText(this, Array.from({ length: count }, (_, index) => `e${index}`).join(','))
})

When('se pega {string} en el campo de etiquetas', async function (this: MultiWorld, text: string) {
  await pasteText(this, text.replace(/\\n/g, '\n'))
})

When('se escribe {string} en el campo de etiquetas y se pulsa Enter', async function (this: MultiWorld, text: string) {
  const input = this.tags!.find('input')
  await input.setValue(text)
  await input.trigger('keydown', { key: 'Enter' })
  await settle(this.tags!)
})

Then('el campo de etiquetas emitió {int} cambio con {int} etiquetas', function (this: MultiWorld, changes: number, size: number) {
  const emitted = this.tags!.emitted('update:modelValue')!
  assert.equal(emitted.length, changes)
  assert.equal((emitted[0][0] as string[]).length, size)
})

Then('el campo de etiquetas rechazó {string} por {string}', function (this: MultiWorld, tag: string, reason: string) {
  assert.deepEqual(
    this.tags!.emitted('invalid')?.map((args) => args[0]),
    [{ tag, reason }],
  )
})

Then('el campo de etiquetas no rechazó nada', function (this: MultiWorld) {
  assert.equal(this.tags!.emitted('invalid'), undefined)
})

Then('el campo de etiquetas no cambió', function (this: MultiWorld) {
  assert.equal(this.tags!.emitted('update:modelValue'), undefined)
})

Then('el campo de etiquetas muestra el aviso {string}', function (this: MultiWorld, text: string) {
  assert.equal(this.tags!.find('[role=status]').text(), text)
})

Then('el campo de etiquetas tiene {string}', function (this: MultiWorld, value: string) {
  assert.deepEqual(
    this.tags!.findAll('.tag-chip-text').map((tag) => tag.text()),
    csv(value),
  )
})

Given('una selección múltiple vacía', function (this: MultiWorld) {
  buildMulti(this, [])
})

Given('una selección múltiple con {string} y máximo {int}', function (this: MultiWorld, value: string, max: number) {
  buildMulti(this, csv(value), { max })
})

When('se abre la selección múltiple', async function (this: MultiWorld) {
  await this.multi!.find('input').trigger('click')
  await settle(this.multi!)
})

When('se busca {string} en la selección múltiple', async function (this: MultiWorld, text: string) {
  await this.multi!.find('input').setValue(text)
  await settle(this.multi!)
})

When('se elige {string} en la selección múltiple', async function (this: MultiWorld, label: string) {
  const option = [...document.body.querySelectorAll<HTMLElement>('[role=option]')].find((row) => row.textContent!.trim() === label)
  assert.ok(option, `no se ve la opción ${label}`)
  option.click()
  await settle(this.multi!)
})

When('se pulsa Backspace en la selección múltiple', async function (this: MultiWorld) {
  await this.multi!.find('input').trigger('keydown', { key: 'Backspace' })
  await settle(this.multi!)
})

Then('la selección múltiple no cambió', function (this: MultiWorld) {
  assert.equal(this.multi!.emitted('update:modelValue'), undefined)
})

Then('la opción {string} está bloqueada', function (this: MultiWorld, label: string) {
  const option = [...document.body.querySelectorAll<HTMLElement>('[role=option]')].find((row) => row.textContent!.trim() === label)!
  assert.equal(option.getAttribute('aria-disabled'), 'true')
})

Then('la selección múltiple lista solo {string}', function (label: string) {
  assert.deepEqual(
    [...document.body.querySelectorAll('[role=option]')].map((row) => row.textContent!.trim()),
    [label],
  )
})

Then('la selección múltiple dice {string}', function (text: string) {
  assert.equal(document.body.querySelector('.ms-pop [role=status]')!.textContent, text)
})

Then('la selección múltiple emitió {string}', function (this: MultiWorld, value: string) {
  assert.deepEqual(
    this.multi!.emitted('update:modelValue')!.map((args) => args[0]),
    [csv(value)],
  )
})

Then('la selección múltiple muestra las etiquetas {string}', function (this: MultiWorld, value: string) {
  assert.deepEqual(
    this.multi!.findAll('.tag-chip-text').map((tag) => tag.text()),
    csv(value),
  )
})
