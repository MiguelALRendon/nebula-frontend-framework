import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaAppContainer from '../../packages/ui/src/components/NebulaAppContainer.vue'
import type { NavGroup } from '../../packages/ui/src/utils/shell/nav'

interface AppWorld {
  app?: VueWrapper
}

const nav: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'inicio', label: 'Inicio' },
      { id: 'proyectos', label: 'Proyectos' },
    ],
  },
]

const resize = async (width: number) => {
  ;(window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })
  await flushPromises()
}

const render = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(NebulaAppContainer, { props: { nav, ...props }, slots, attachTo: document.body })

const item = (world: AppWorld, label: string) => world.app!.findAll('.n-sidebar .sb-item').find((entry) => entry.text() === label)!

After({ tags: '@contenedor' }, async function (this: AppWorld) {
  this.app?.unmount()
  await resize(1280)
})

Given('un contenedor de aplicación en escritorio', async function (this: AppWorld) {
  await resize(1280)
  this.app = render()
})

Given('un contenedor de aplicación sin navegación', function (this: AppWorld) {
  this.app = render({ nav: [] })
})

Given('un contenedor de aplicación con título y módulo propios', function (this: AppWorld) {
  this.app = render({}, { title: () => h('h2', 'Mi título'), default: () => h('p', 'Módulo') })
})

When('se elige el ítem {string} del contenedor', async function (this: AppWorld, label: string) {
  await item(this, label).trigger('click')
})

When('se cierra la pestaña {string} del contenedor', async function (this: AppWorld, id: string) {
  await this.app!.find(`[data-item="${id}"] .tab-close`).trigger('click')
})

When('la ventana pasa a {int} píxeles', async function (this: AppWorld, width: number) {
  await resize(width)
})

When('se abre el menú de navegación del contenedor', async function (this: AppWorld) {
  await this.app!.find('.tb-menu').trigger('click')
  await flushPromises()
})

Then('el contenedor tiene barra lateral, barra superior y pestañas', function (this: AppWorld) {
  for (const part of ['.n-sidebar', '.n-topbar', '.n-tabs']) assert.equal(this.app!.find(part).exists(), true)
})

Then('el contenedor muestra las pestañas {string}', function (this: AppWorld, titles: string) {
  assert.equal(
    this.app!.findAll('[role="tab"]')
      .map((tab) => tab.text())
      .join(', '),
    titles,
  )
})

Then('el título del contenedor es {string}', function (this: AppWorld, title: string) {
  assert.equal(this.app!.find('h1').text(), title)
})

Then('el ítem {string} queda marcado en la barra lateral', function (this: AppWorld, label: string) {
  assert.equal(item(this, label).attributes('aria-current'), 'page')
})

Then('el contenedor muestra {string} en la barra superior', function (this: AppWorld, text: string) {
  assert.equal(this.app!.find('header h2').text(), text)
})

Then('el contenedor muestra {string} en el área de contenido', function (this: AppWorld, text: string) {
  assert.equal(this.app!.find('main').text(), text)
})

Then('el contenedor no muestra el panel de navegación', function () {
  assert.equal(document.querySelector('.drawer-panel'), null)
})

Then('el contenedor muestra un diálogo modal {string}', function (label: string) {
  const panel = document.querySelector('[role="dialog"][aria-modal="true"]')
  assert.equal(panel?.getAttribute('aria-label'), label)
})
