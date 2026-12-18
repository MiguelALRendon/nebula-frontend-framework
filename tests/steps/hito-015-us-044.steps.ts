import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaApprovalTrail from '../../packages/ui/src/components/NebulaApprovalTrail.vue'
import NebulaStatusPipeline from '../../packages/ui/src/components/NebulaStatusPipeline.vue'

interface ProcessWorld {
  pipeline: VueWrapper
  trail: VueWrapper
}

const AT = '2026-12-04T15:30:00'
const COMPONENTS = resolve(__dirname, '../../packages/ui/src/components')

After({ tags: '@proceso-us044' }, function (this: ProcessWorld) {
  this.pipeline?.unmount()
  this.trail?.unmount()
  document.body.innerHTML = ''
})

const split = (list: string) => (list === '' ? [] : list.split(','))
const showTrail = (world: ProcessWorld, entries: unknown[]) => {
  world.trail = mount(NebulaApprovalTrail, { props: { entries }, attachTo: document.body })
}

Given('unas etapas {string} con la actual {string}', function (this: ProcessWorld, ids: string, current: string) {
  const stages = split(ids).map((id) => ({ id, label: `Etapa ${id}` }))
  this.pipeline = mount(NebulaStatusPipeline, { props: { stages, current }, attachTo: document.body })
})

Given('una etapa con el estado {string}', function (this: ProcessWorld, state: string) {
  this.pipeline = mount(NebulaStatusPipeline, { props: { stages: [{ id: 'a', label: 'Única', state }], current: 'a' }, attachTo: document.body })
})

Given('un historial con una entrada sin responsable', function (this: ProcessWorld) {
  showTrail(this, [{ id: 1, approver: '', at: AT, decision: 'pendiente' }])
})

Given('un historial con {int} entradas', function (this: ProcessWorld, count: number) {
  const names = ['Ana Pérez', 'Luis Gómez', 'Marta Ríos']
  const decisions = ['aprobado', 'rechazado', 'en-revision']
  showTrail(
    this,
    Array.from({ length: count }, (_, index) => ({ id: index, approver: names[index % 3], at: AT, decision: decisions[index % 3] })),
  )
})

Then('las etapas tienen {int} marcadas como actuales', function (this: ProcessWorld, count: number) {
  assert.equal(this.pipeline.findAll('[aria-current="step"]').length, count)
})

Then('las etapas tienen {int} marcadas como actuales y es la segunda', function (this: ProcessWorld, count: number) {
  const marked = this.pipeline.findAll('[aria-current="step"]')
  assert.equal(marked.length, count)
  assert.equal(marked[0].element, this.pipeline.findAll('li')[1].element)
})

Then('las etapas muestran {string} y ninguna lista', function (this: ProcessWorld, text: string) {
  assert.equal(this.pipeline.find('.empty').text(), text)
  assert.equal(this.pipeline.find('ol').exists(), false)
})

Then('la etapa muestra {string} con tono {string} e icono', function (this: ProcessWorld, text: string, tone: string) {
  const tag = this.pipeline.find('.tag')
  assert.equal(tag.text(), text)
  assert.ok(tag.classes().includes(`t-${tone}`))
  assert.ok(tag.find('svg').exists())
})

Then('el historial muestra {string} y {int} avatares', function (this: ProcessWorld, text: string, avatars: number) {
  assert.equal(this.trail.find('.name').text(), text)
  assert.equal(this.trail.findAll('.avatar').length, avatars)
})

Then('el historial muestra el texto vacío {string}', function (this: ProcessWorld, text: string) {
  assert.equal(this.trail.find('.empty').text(), text)
  assert.equal(this.trail.find('ol').exists(), false)
})

Then('ni las etapas ni el historial nombran estados de negocio en su código', function () {
  for (const file of ['NebulaStatusPipeline.vue', 'NebulaApprovalTrail.vue']) {
    assert.ok(!/borrador|aprobado|pagado|draft|approved|paid/i.test(readFileSync(resolve(COMPONENTS, file), 'utf8')))
  }
})

Then('las etapas no tienen elementos enfocables', function (this: ProcessWorld) {
  assert.equal(this.pipeline.findAll('button, a, input, [tabindex]').length, 0)
})

Then('el historial tiene {int} filas con responsable, fecha y decisión con icono y texto', function (this: ProcessWorld, rows: number) {
  const found = this.trail.findAll('li')
  assert.equal(found.length, rows)
  for (const row of found) {
    assert.notEqual(row.find('.name').text(), '')
    assert.ok(row.find('time').attributes('datetime'))
    assert.ok(row.find('.tag svg').exists())
    assert.notEqual(row.find('.tag .text').text(), '')
  }
})
