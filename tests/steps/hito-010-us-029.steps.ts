import assert from 'node:assert/strict'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaAnchorNav from '../../packages/ui/src/components/NebulaAnchorNav.vue'
import NebulaPageHeader from '../../packages/ui/src/components/NebulaPageHeader.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'
import { installObserver, type FakeObserver } from '../../packages/ui/tests/support/intersection-observer'

interface PageWorld {
  views: VueWrapper[]
  header: VueWrapper
  nav: VueWrapper
  observers: FakeObserver[]
}

const original = globalThis.IntersectionObserver

After({ tags: '@encabezado-anclas' }, function (this: PageWorld) {
  this.views?.forEach((view) => view.unmount())
  globalThis.IntersectionObserver = original
  document.body.innerHTML = ''
  setLocale('es')
})

function header(world: PageWorld, props: Record<string, unknown>, slots: Record<string, string> = {}): void {
  world.header = mount(NebulaPageHeader, { props: { title: 'Pedido 1042', ...props }, slots, attachTo: document.body })
  world.views = [...(world.views ?? []), world.header]
}
async function index(world: PageWorld, ids: string[]): Promise<void> {
  world.observers = installObserver((name, value) => Object.assign(globalThis, { [name]: value }))
  const present = ids.filter((id) => id !== 'fantasma')
  document.body.insertAdjacentHTML('beforeend', present.map((id) => `<section id="${id}"></section>`).join(''))
  world.nav = mount(NebulaAnchorNav, { props: { items: ids.map((id) => ({ id, label: id })) }, attachTo: document.body })
  world.views = [...(world.views ?? []), world.nav]
  await flushPromises()
}

const breadcrumb = [{ label: 'Inicio', href: '/inicio' }]
const actions = { actions: '<button>Guardar</button>' }

Given('un encabezado de página {string}', function (this: PageWorld, title: string) {
  header(this, { title })
})

Given('un encabezado de página con el sub-estado {string}', function (this: PageWorld, id: string) {
  header(this, { status: { id } })
})

Given('un encabezado de página con migas, acciones y el sub-estado {string}', function (this: PageWorld, id: string) {
  header(this, { status: { id }, breadcrumb }, actions)
})

Given('un índice con las secciones {string}', async function (this: PageWorld, ids: string) {
  await index(this, ids.split(','))
})

Given('el idioma inglés y un encabezado con acciones junto a un índice', async function (this: PageWorld) {
  setLocale('en')
  header(this, {}, actions)
  await index(this, ['datos'])
})

When('quedan visibles las secciones {string}', async function (this: PageWorld, ids: string) {
  await this.observers[0].show(Object.fromEntries(ids.split(',').map((id) => [id, true])))
})

When('se desmonta el índice', function (this: PageWorld) {
  this.nav.unmount()
  this.views = this.views.filter((view) => view !== this.nav)
})

Then('el encabezado solo muestra el título {string}', function (this: PageWorld, title: string) {
  assert.equal(this.header.find('h1').text(), title)
  assert.equal(this.header.text(), title)
})

Then('el encabezado no muestra insignia', function (this: PageWorld) {
  assert.equal(this.header.find('.badge').exists(), false)
})

Then('el índice solo sigue la sección {string}', function (this: PageWorld, id: string) {
  assert.deepEqual(
    this.observers[0].targets.map((target) => target.id),
    [id],
  )
})

Then('el índice marca {string}', function (this: PageWorld, label: string) {
  assert.deepEqual(
    this.nav.findAll('[aria-current="location"]').map((link) => link.text()),
    [label],
  )
})

Then('el índice ya no observa la página', function (this: PageWorld) {
  assert.equal(this.observers[0].disconnected, true)
})

Then('las acciones se llaman {string} y el índice {string}', function (this: PageWorld, group: string, nav: string) {
  assert.equal(this.header.find('[role="group"]').attributes('aria-label'), group)
  assert.equal(this.nav.find('nav').attributes('aria-label'), nav)
})

Then('el encabezado muestra las migas, las acciones y el estado {string} con icono', function (this: PageWorld, label: string) {
  assert.equal(this.header.find('nav a').text(), 'Inicio')
  assert.equal(this.header.find('[role="group"] button').text(), 'Guardar')
  assert.equal(this.header.find('.badge').text(), label)
  assert.equal(this.header.find('.badge svg').exists(), true)
})
