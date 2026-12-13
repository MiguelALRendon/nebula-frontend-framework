import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaTopbar from '../../packages/ui/src/components/NebulaTopbar.vue'
import type { ShellCrumb } from '../../packages/ui/src/utils/shell/nav'

interface TopbarWorld {
  view?: VueWrapper
}

const crumbs: ShellCrumb[] = [{ label: 'Gestión' }, { label: 'Proyectos', href: '#proyectos' }]

After({ tags: '@barra-superior' }, function (this: TopbarWorld) {
  this.view?.unmount()
})

Given('una barra superior con resultados de búsqueda', function (this: TopbarWorld) {
  this.view = mount(NebulaTopbar, {
    props: { crumbs, title: 'Atlas' },
    slots: { 'search-results': ({ query }: { query: string }) => h('button', `Atlas (${query})`), actions: () => h('button', 'Nuevo') },
  })
})

Given('una barra superior sin migas', function (this: TopbarWorld) {
  this.view = mount(NebulaTopbar, { props: { crumbs: [] } })
})

Given('una barra superior móvil con migas', function (this: TopbarWorld) {
  this.view = mount(NebulaTopbar, { props: { crumbs, mobile: true } })
})

When('se escribe {string} en la búsqueda contextual', async function (this: TopbarWorld, query: string) {
  const input = this.view!.find('input')
  await input.trigger('focusin')
  await input.setValue(query)
})

When('se pulsa Escape en la búsqueda contextual', async function (this: TopbarWorld) {
  await this.view!.find('input').trigger('keydown', { key: 'Escape' })
})

When('se elige la miga {string}', async function (this: TopbarWorld, label: string) {
  await this.view!.findAll('ol a')
    .find((link) => link.text() === label)!
    .trigger('click')
})

Then('la barra superior no muestra resultados', function (this: TopbarWorld) {
  assert.equal(this.view!.find('[role="dialog"]').exists(), false)
})

Then('la barra superior no pinta la ruta de navegación', function (this: TopbarWorld) {
  assert.equal(this.view!.find('ol').exists(), false)
})

Then('la barra superior ofrece {string}', function (this: TopbarWorld, label: string) {
  assert.equal(this.view!.find(`[aria-label="${label}"]`).exists(), true)
})

Then('la barra superior muestra el resultado {string}', function (this: TopbarWorld, text: string) {
  assert.equal(this.view!.find('[role="dialog"]').text(), text)
})

Then('la barra superior avisa la miga {string}', function (this: TopbarWorld, label: string) {
  const [crumb] = this.view!.emitted('crumb-click')![0] as [ShellCrumb]
  assert.equal(crumb.label, label)
})

Then('la barra superior muestra la acción {string}', function (this: TopbarWorld, label: string) {
  assert.equal(this.view!.find('.tb-end').text(), label)
})
