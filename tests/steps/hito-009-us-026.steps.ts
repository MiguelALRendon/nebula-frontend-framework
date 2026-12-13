import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaTabStrip from '../../packages/ui/src/components/NebulaTabStrip.vue'
import { closeMenu, menu } from '../../packages/ui/src/stores/menu'
import type { ShellTab } from '../../packages/ui/src/utils/shell/tabs'

interface TabsWorld {
  strip?: VueWrapper
}

const group: ShellTab[] = [
  { id: 'Inicio', title: 'Inicio', closable: false },
  { id: 'Proyectos', title: 'Proyectos' },
  { id: 'Atlas', title: 'Atlas', parent: 'Proyectos' },
  { id: 'Clientes', title: 'Clientes' },
]

function render(tabs: ShellTab[], active: string): VueWrapper {
  const view: VueWrapper = mount(NebulaTabStrip, {
    attachTo: document.body,
    props: {
      tabs,
      active,
      'onUpdate:tabs': (value: ShellTab[]) => view.setProps({ tabs: value }),
      'onUpdate:active': (value: string) => view.setProps({ active: value }),
    },
  })
  return view
}

const tab = (world: TabsWorld, title: string) => world.strip!.find(`[data-item="${title}"] [role="tab"]`)

After({ tags: '@pestanas' }, function (this: TabsWorld) {
  closeMenu()
  this.strip?.unmount()
})

Given('una tira de pestañas con una sola pestaña no cerrable', function (this: TabsWorld) {
  this.strip = render(group.slice(0, 1), 'Inicio')
})

Given('una tira de pestañas con el grupo {string} y la activa {string}', function (this: TabsWorld, _group: string, active: string) {
  this.strip = render(group, active)
})

Given('una tira de pestañas con {int} pestañas', function (this: TabsWorld, total: number) {
  this.strip = render(
    Array.from({ length: total }, (_, index) => ({ id: `p${index}`, title: `Pestaña ${index}` })),
    'p0',
  )
})

When('se pulsa Supr en la pestaña {string}', async function (this: TabsWorld, title: string) {
  await tab(this, title).trigger('keydown', { key: 'Delete' })
})

When('se pulsa ArrowRight en la pestaña {string}', async function (this: TabsWorld, title: string) {
  await tab(this, title).trigger('keydown', { key: 'ArrowRight' })
})

When('en el menú de la pestaña {string} se elige {string}', async function (this: TabsWorld, title: string, label: string) {
  await this.strip!.find(`[data-item="${title}"]`).trigger('contextmenu')
  menu.items.find((item) => item.label === label)!.action!()
  await flushPromises()
})

When('se colapsa el grupo de detalles', async function (this: TabsWorld) {
  await this.strip!.find('.group-toggle').trigger('click')
})

When('se abre la lista de todas las pestañas', async function (this: TabsWorld) {
  await this.strip!.find('.tabs-all').trigger('click')
})

Then('la tira muestra las pestañas {string}', function (this: TabsWorld, titles: string) {
  assert.equal(
    this.strip!.findAll('[role="tab"]')
      .map((item) => item.text())
      .join(', '),
    titles,
  )
})

Then('la pestaña activa de la tira es {string}', function (this: TabsWorld, title: string) {
  assert.equal(this.strip!.find('[aria-selected="true"]').text(), title)
})

Then('la lista de pestañas ofrece {int} entradas', function (this: TabsWorld, total: number) {
  assert.equal(menu.items.length, total)
})

Then('la pestaña {string} describe {string}', function (this: TabsWorld, title: string, text: string) {
  const id = tab(this, title).attributes('aria-describedby')!
  assert.equal(document.getElementById(id)!.textContent, text)
})
