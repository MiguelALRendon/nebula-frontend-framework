import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaGlassMenu from '../../packages/ui/src/components/NebulaGlassMenu.vue'
import NebulaDropdown from '../../packages/ui/src/components/NebulaDropdown.vue'
import NebulaLink from '../../packages/ui/src/components/NebulaLink.vue'
import NebulaSplitButton from '../../packages/ui/src/components/NebulaSplitButton.vue'
import { closeMenu, menu } from '../../packages/ui/src/stores/menu'
import { setLocale } from '../../packages/ui/src/utils/i18n'

interface MenuWorld {
  views: VueWrapper[]
  view?: VueWrapper
  chosen?: boolean
}

After({ tags: '@menus-enlaces' }, function (this: MenuWorld) {
  closeMenu()
  this.views?.forEach((view) => view.unmount())
  setLocale('es')
})

function host(world: MenuWorld): void {
  world.views = [mount(NebulaGlassMenu, { attachTo: document.body })]
}
function dropdown(world: MenuWorld, items: { label: string }[]): void {
  world.views.push(mount(NebulaDropdown, { props: { items, label: 'Acciones' }, attachTo: document.body }))
}
function split(world: MenuWorld, props: Record<string, unknown> = {}): void {
  host(world)
  const items = [{ label: 'Guardar como', action: () => (world.chosen = true) }]
  world.view = mount(NebulaSplitButton, { props: { items, label: 'Guardar', ...props }, attachTo: document.body })
  world.views.push(world.view)
}
const trigger = (world: MenuWorld, position: number) => world.views[position].find('button')

Given('un menú desplegable sin elementos', function (this: MenuWorld) {
  host(this)
  dropdown(this, [])
})

Given('un menú desplegable con {string}', function (this: MenuWorld, label: string) {
  host(this)
  dropdown(this, [{ label }])
})

Given('dos menús desplegables', function (this: MenuWorld) {
  host(this)
  dropdown(this, [{ label: 'A' }])
  dropdown(this, [{ label: 'B' }])
})

Given('un botón dividido deshabilitado', function (this: MenuWorld) {
  split(this, { disabled: true })
})

Given('un botón dividido en inglés', function (this: MenuWorld) {
  setLocale('en')
  split(this)
})

Given('un botón dividido con la alternativa {string}', function (this: MenuWorld, _label: string) {
  split(this)
})

Given('un enlace a {string}', function (this: MenuWorld, href: string) {
  this.views = [mount(NebulaLink, { props: { href }, slots: { default: () => 'Abrir' } })]
  this.view = this.views[0]
})

When('se activa el menú desplegable {int}', async function (this: MenuWorld, position: number) {
  await trigger(this, position).trigger('click')
  await flushPromises()
})

When('se pulsa Escape en el menú', async function (this: MenuWorld) {
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
})

When('se activan sus dos segmentos', async function (this: MenuWorld) {
  await this.view!.find('.sb-main').trigger('click')
  await this.view!.find('.sb-more').trigger('click')
})

When('se elige la alternativa {string}', async function (this: MenuWorld, label: string) {
  await this.view!.find('.sb-more').trigger('click')
  await flushPromises()
  ;[...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent?.trim() === label)!.click()
  await flushPromises()
})

Then('no hay menú abierto', function (this: MenuWorld) {
  assert.equal(menu.open, false)
})

Then('el foco está en el menú desplegable {int}', function (this: MenuWorld, position: number) {
  assert.equal(document.activeElement, trigger(this, position).element)
})

Then('solo el menú desplegable {int} está expandido', function (this: MenuWorld, position: number) {
  const expanded = this.views.slice(1).map((view) => view.find('button').attributes('aria-expanded') === 'true')
  assert.deepEqual(
    expanded,
    expanded.map((_, index) => index === position - 1),
  )
})

Then('el botón dividido no avisa la acción principal', function (this: MenuWorld) {
  assert.equal(this.view!.emitted('click'), undefined)
})

Then('el segmento de menú se llama {string}', function (this: MenuWorld, label: string) {
  assert.equal(this.view!.find('.sb-more').attributes('aria-label'), label)
})

Then('se ejecuta la alternativa', function (this: MenuWorld) {
  assert.equal(this.chosen, true)
})

Then('el enlace no tiene destino ni indicador externo', function (this: MenuWorld) {
  assert.equal(this.view!.find('a').attributes('href'), undefined)
  assert.equal(this.view!.find('svg').exists(), false)
})
