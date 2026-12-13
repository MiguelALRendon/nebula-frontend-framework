import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaSidebar from '../../packages/ui/src/components/NebulaSidebar.vue'
import { closeMenu, menu } from '../../packages/ui/src/stores/menu'
import type { NavGroup, NavItem } from '../../packages/ui/src/utils/shell/nav'

interface SidebarWorld {
  view?: VueWrapper
  warnings: string[]
}

const reports: NavGroup[] = [
  {
    label: 'Análisis',
    items: [{ id: 'informes', label: 'Informes', children: [{ id: 'fin', label: 'Financieros', children: [{ id: 'ing', label: 'Ingresos mensuales' }] }] }],
  },
]
const deep: NavItem = { id: 'a', label: 'A', children: [{ id: 'b', label: 'B', children: [{ id: 'c', label: 'C', children: [{ id: 'd', label: 'D' }] }] }] }

function render(world: SidebarWorld, props: { groups: NavGroup[]; activeId?: string; collapsed?: boolean }) {
  world.warnings = []
  const original = console.warn
  console.warn = (message: string) => void world.warnings.push(message)
  try {
    world.view = mount(NebulaSidebar, { props })
  } finally {
    console.warn = original
  }
}

const entries = (world: SidebarWorld) => world.view!.findAll('[data-id]')

After({ tags: '@carcasa' }, function (this: SidebarWorld) {
  this.view?.unmount()
  closeMenu()
})

Given('una barra lateral con un árbol de cuatro niveles', function (this: SidebarWorld) {
  render(this, { groups: [{ label: 'General', items: [deep] }], activeId: 'd' })
})

Given('una barra lateral con informes de tres niveles', function (this: SidebarWorld) {
  render(this, { groups: reports })
})

Given('una barra lateral contraída', function (this: SidebarWorld) {
  render(this, { groups: reports, collapsed: true })
})

When('se busca el módulo {string}', async function (this: SidebarWorld, query: string) {
  await this.view!.find('input[type="search"]').setValue(query)
})

When('se elige el elemento {string} de la barra lateral', async function (this: SidebarWorld, label: string) {
  const entry = entries(this).find((button) => button.text() === label || button.attributes('aria-label') === label)
  await entry!.trigger('click')
})

Then('la barra lateral muestra {int} elementos y avisa en consola', function (this: SidebarWorld, total: number) {
  assert.equal(entries(this).length, total)
  assert.equal(this.warnings.length, 1)
  assert.match(this.warnings[0], /tres niveles/)
})

Then('la barra lateral dice {string}', function (this: SidebarWorld, message: string) {
  assert.equal(this.view!.find('[role="status"]').text(), message)
})

Then('la barra lateral lista {string}', function (this: SidebarWorld, labels: string) {
  assert.equal(
    entries(this)
      .map((button) => button.text())
      .join(','),
    labels,
  )
})

Then('el menú de la barra lateral lista {string}', function (this: SidebarWorld, labels: string) {
  assert.equal(
    menu.items
      .filter((item) => !item.divider)
      .map((item) => item.label)
      .join(','),
    labels,
  )
})

Then('la barra lateral avisa la selección {string}', function (this: SidebarWorld, id: string) {
  const picked = this.view!.emitted('select')!.map(([item]) => (item as NavItem).id)
  assert.deepEqual(picked, [id])
})
