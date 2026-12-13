import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaCascader from '../../packages/ui/src/components/NebulaCascader.vue'

interface CascadeWorld {
  cascader?: VueWrapper
}

const TREE = [
  {
    value: 'mx',
    label: 'México',
    children: [
      { value: 'jal', label: 'Jalisco', children: [{ value: 'gdl', label: 'Guadalajara' }] },
      { value: 'son', label: 'Sonora', disabled: true, children: [{ value: 'her', label: 'Hermosillo' }] },
    ],
  },
  { value: 'ca', label: 'Canadá', children: [{ value: 'on', label: 'Ontario', children: [{ value: 'tor', label: 'Toronto' }] }] },
]

const settle = async (wrapper: VueWrapper) => {
  for (let index = 0; index < 4; index += 1) await wrapper.vm.$nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const nodes = () => [...document.body.querySelectorAll<HTMLElement>('[role=treeitem]')]

After({ tags: '@cascada' }, function (this: CascadeWorld) {
  this.cascader?.unmount()
  document.body.innerHTML = ''
})

function build(world: CascadeWorld, options: unknown[], modelValue: string[] = []) {
  world.cascader?.unmount()
  world.cascader = mount(NebulaCascader, {
    props: {
      label: 'Ubicación',
      options,
      modelValue,
      'onUpdate:modelValue': (next: unknown) => void world.cascader!.setProps({ modelValue: next as string[] }),
    },
    attachTo: document.body,
  })
}

Given('un selector jerárquico de país, estado y ciudad', function (this: CascadeWorld) {
  build(this, TREE)
})

Given('un selector jerárquico con la ruta {string}', function (this: CascadeWorld, route: string) {
  build(this, TREE, route.split(','))
})

Given('un selector jerárquico sin opciones', function (this: CascadeWorld) {
  build(this, [])
})

When('se abre el selector jerárquico', async function (this: CascadeWorld) {
  await this.cascader!.find('button.cs-field').trigger('click')
  await settle(this.cascader!)
})

When('se elige {string} en el selector jerárquico', async function (this: CascadeWorld, label: string) {
  const node = nodes().find((item) => item.querySelector('.cs-text')!.textContent === label)
  assert.ok(node, `no se ve ${label}`)
  node.click()
  await settle(this.cascader!)
})

Then('el selector jerárquico no emitió nada', function (this: CascadeWorld) {
  assert.equal(this.cascader!.emitted('update:modelValue'), undefined)
})

Then('el selector jerárquico muestra {int} niveles', function (count: number) {
  assert.equal(document.body.querySelectorAll('[role=tree]').length, count)
})

Then('el selector jerárquico no ofrece {string}', function (label: string) {
  assert.ok(!nodes().some((item) => item.textContent!.includes(label)))
})

Then('el disparador del selector jerárquico muestra {string}', function (this: CascadeWorld, text: string) {
  assert.equal(this.cascader!.find('.cs-value').text(), text)
})

Then('el selector jerárquico avisa {string}', function (text: string) {
  assert.equal(document.body.querySelector('[role=dialog] [role=status]')!.textContent, text)
})

Then('el selector jerárquico emitió la ruta {string}', function (this: CascadeWorld, route: string) {
  assert.deepEqual(
    this.cascader!.emitted('update:modelValue')!.map((args) => args[0]),
    [route.split(',')],
  )
})
