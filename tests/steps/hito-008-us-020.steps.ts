import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaTree, { type TreeNode } from '../../packages/ui/src/components/NebulaTree.vue'

interface TreeWorld {
  view?: VueWrapper
}

function renderTree(world: TreeWorld, nodes: TreeNode[], loadChildren?: () => Promise<TreeNode[]>) {
  world.view = mount(NebulaTree, { attachTo: document.body, props: { nodes, loadChildren, label: 'Plan de cuentas' } })
}

const account = (world: TreeWorld, id: string) => world.view!.find(`[role="treeitem"][data-id="${id}"]`)

After({ tags: '@arbol' }, function (this: TreeWorld) {
  this.view?.unmount()
})

Given('un plan de cuentas con la cuenta {string} deshabilitada', function (this: TreeWorld, id: string) {
  const nodes: TreeNode[] = [
    { id: '1', label: 'Activo', children: [{ id: '11', label: 'Caja' }] },
    { id: '3', label: 'Capital' },
  ]
  renderTree(
    this,
    nodes.map((node) => ({ ...node, disabled: node.id === id })),
  )
})

Given('un plan de cuentas diferido cuya primera carga falla', function (this: TreeWorld) {
  renderTree(this, [{ id: '4', label: 'Ingresos', hasChildren: true }], () => Promise.reject(new Error('sin red')))
})

Given('un plan de cuentas sin nodos', function (this: TreeWorld) {
  renderTree(this, [])
})

When('se hace clic en la cuenta {string}', async function (this: TreeWorld, id: string) {
  await account(this, id).trigger('click')
})

When('se expande la cuenta {string}', async function (this: TreeWorld, id: string) {
  await account(this, id).find('.tree-toggle').trigger('click')
  await flushPromises()
})

When('se pulsa {string} en la cuenta {string}', async function (this: TreeWorld, key: string, id: string) {
  await account(this, id).trigger('keydown', { key })
})

Then('el plan de cuentas no avisa selección', function (this: TreeWorld) {
  assert.equal(this.view!.emitted('update:modelValue'), undefined)
})

Then('la cuenta {string} queda contraída con el error de carga', function (this: TreeWorld, id: string) {
  assert.equal(account(this, id).attributes('aria-expanded'), 'false')
  assert.equal(account(this, id).find('.tree-error').exists(), true)
})

Then('el plan de cuentas dice {string}', function (this: TreeWorld, text: string) {
  assert.equal(this.view!.find('.tree-empty').text(), text)
})

Then('el plan de cuentas no cambia la expansión', function (this: TreeWorld) {
  assert.equal(this.view!.emitted('update:expanded'), undefined)
})

Then('la cuenta elegida es {string}', function (this: TreeWorld, id: string) {
  assert.deepEqual(this.view!.emitted('update:modelValue'), [[id]])
})
