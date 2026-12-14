import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaProgressRing from '../../packages/ui/src/components/NebulaProgressRing.vue'
import NebulaSkeletonGroup from '../../packages/ui/src/components/NebulaSkeletonGroup.vue'

interface LoadingWorld {
  view: VueWrapper
}

After({ tags: '@carga' }, function (this: LoadingWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

Given(/^un anillo de progreso con el valor (\S+)$/, function (this: LoadingWorld, value: string) {
  this.view = mount(NebulaProgressRing, { props: { value: Number(value) } })
})

Given('un esqueleto de tipo {string} con {int} filas', function (this: LoadingWorld, kind: string, rows: number) {
  this.view = mount(NebulaSkeletonGroup, { props: { kind: kind as never, rows } })
})

Then('el anillo declara el avance {int}', function (this: LoadingWorld, percent: number) {
  assert.equal(this.view.attributes('aria-valuenow'), String(percent))
})

Then('el esqueleto de tabla tiene {int} filas', function (this: LoadingWorld, rows: number) {
  assert.equal(this.view.findAll('.row.body').length, rows)
})

Then('el esqueleto usa el diseño {string}', function (this: LoadingWorld, kind: string) {
  assert.ok(this.view.classes().includes(`k-${kind}`))
})

Then('el esqueleto anuncia {string}', function (this: LoadingWorld, text: string) {
  assert.equal(this.view.attributes('role'), 'status')
  assert.equal(this.view.find('.sr-only').text(), text)
})
