import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaGanttChart from '../../packages/ui/src/components/NebulaGanttChart.vue'
import * as orgEntry from '../../packages/ui/src/entries/org-chart'
import NebulaOrgChart from '../../packages/ui/src/components/NebulaOrgChart.vue'
import NebulaResourceScheduler from '../../packages/ui/src/components/NebulaResourceScheduler.vue'
import NebulaSelect from '../../packages/ui/src/components/NebulaSelect.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'
import { ganttLoader } from '../../packages/ui/src/utils/lazy/gantt'
import { setRegion } from '../../packages/ui/src/utils/region'
import type { GanttEngineConstructor, GanttTask } from '../../packages/ui/src/utils/ganttTypes'
import type { OrgNode } from '../../packages/ui/src/utils/orgModel'
import type { SchedulerEvent, SchedulerView } from '../../packages/ui/src/utils/schedulerTypes'
import { FakeGantt } from '../../packages/ui/tests/support/fakeGantt'

interface GanttWorld {
  view: VueWrapper
  loads: number
}

const originalLoad = ganttLoader.load

After({ tags: '@gantt-us061' }, function (this: GanttWorld) {
  this.view?.unmount()
  ganttLoader.load = originalLoad
  FakeGantt.reset()
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
})

const task = (id: string, extra: Partial<GanttTask> = {}, day = 1): GanttTask => ({
  id,
  name: `Tarea ${id}`,
  start: `2026-12-0${day}`,
  end: `2026-12-0${day + 3}`,
  ...extra,
})
const chain = (): GanttTask[] => [task('a'), task('b', { dependencies: ['a'] }, 2), task('c', { dependencies: ['b'] }, 3)]

function installEngine(world: GanttWorld): void {
  world.loads = 0
  FakeGantt.reset()
  ganttLoader.load = () => {
    world.loads += 1
    return Promise.resolve(FakeGantt as unknown as GanttEngineConstructor)
  }
}

async function open(world: GanttWorld, tasks: GanttTask[], props: Record<string, unknown> = {}) {
  installEngine(world)
  world.view = mount(NebulaGanttChart, { props: { tasks, ...props }, attachTo: document.body })
  await flushPromises()
}

const engine = () => FakeGantt.instances[FakeGantt.instances.length - 1]
const last = (world: GanttWorld, event: string) => world.view.emitted(event)?.at(-1)
const bar = (world: GanttWorld, index: number) => world.view.findAll('.bar-wrapper')[index]

Given('un diagrama de Gantt con la tarea {string} que depende de {string}', async function (this: GanttWorld, id: string, missing: string) {
  await open(this, [task('a'), task(id, { dependencies: [missing] })])
})

Given('un diagrama de Gantt con las tareas {string} y {string} que dependen una de la otra', async function (this: GanttWorld, first: string, second: string) {
  await open(this, [task(first, { dependencies: [second] }), task(second, { dependencies: [first] })])
})

Given('un diagrama de Gantt con una tarea que termina antes de empezar', async function (this: GanttWorld) {
  await open(this, [task('a'), { ...task('x'), start: '2026-12-09', end: '2026-12-01' }])
})

Given('un diagrama de Gantt con la tarea {string} llamada {string}', async function (this: GanttWorld, id: string, name: string) {
  await open(this, [{ ...task(id), name }])
})

Given('un diagrama de Gantt con {int} tareas', async function (this: GanttWorld, count: number) {
  await open(
    this,
    Array.from({ length: count }, (_, index) => task(String.fromCharCode(97 + index), {}, index + 1)),
  )
})

Given('un diagrama de Gantt con {int} tareas encadenadas', async function (this: GanttWorld, count: number) {
  await open(this, chain().slice(0, count))
})

Given('el módulo del diagrama de Gantt importado sin montar', function (this: GanttWorld) {
  installEngine(this)
})

Given('un diagrama de Gantt cuya biblioteca no carga', async function (this: GanttWorld) {
  installEngine(this)
  ganttLoader.load = () => Promise.reject(new Error('sin red'))
  this.view = mount(NebulaGanttChart, { props: { tasks: chain() }, attachTo: document.body })
  await flushPromises()
})

Given('un diagrama de Gantt en inglés con región {string}', async function (this: GanttWorld, region: string) {
  setLocale('en')
  await open(this, [{ ...task('a'), name: 'Plan', progress: 40 }], { region })
})

When('se mueve la primera barra un día con la flecha derecha', async function (this: GanttWorld) {
  await bar(this, 0).trigger('keydown', { key: 'ArrowRight' })
})

When('se arrastra la primera barra y se pulsa Escape antes de soltar', async function (this: GanttWorld) {
  await bar(this, 0).trigger('mousedown')
  engine().changeDates('t0', new Date('2026-12-03T00:00:00'), new Date('2026-12-06T23:59:59'))
  bar(this, 0).element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  window.dispatchEvent(new MouseEvent('mouseup'))
  await flushPromises()
})

When('se pide que la primera tarea dependa de la última', async function (this: GanttWorld) {
  const bars = engine().$container.querySelectorAll('.bar')
  engine()
    .$container.querySelectorAll('.link-handle')[2]
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  const original = document.elementFromPoint
  document.elementFromPoint = () => bars[0]
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
  document.elementFromPoint = original
  await flushPromises()
})

When('se elige la segunda tarea y se pulsa {string}', async function (this: GanttWorld, label: string) {
  await bar(this, 1).trigger('keydown', { key: 'Enter' })
  const button = this.view.findAll('.actions button').find((candidate) => candidate.text() === label)
  assert.ok(button, `falta el botón ${label}`)
  await button.trigger('click')
})

When('se quita su dependencia con el botón de quitar', async function (this: GanttWorld) {
  await this.view.get('.deps button').trigger('click')
})

When('se elige la tercera tarea y se agrega la dependencia de la primera con el panel', async function (this: GanttWorld) {
  await bar(this, 2).trigger('keydown', { key: 'Enter' })
  this.view.getComponent(NebulaSelect).vm.$emit('update:modelValue', 'a')
  await flushPromises()
  await this.view.get('.add > button').trigger('click')
})

Then('el diagrama reporta el error {string}', function (this: GanttWorld, reason: string) {
  const reasons = this.view.emitted('error')?.map((entry) => entry[0]) ?? []
  assert.ok(reasons.includes(reason), `errores emitidos: ${reasons.join(', ') || 'ninguno'}`)
})

Then('la tarea {string} no tiene flechas de dependencia', function (this: GanttWorld, id: string) {
  assert.deepEqual(engine().tasks.find((entry) => entry.name === `Tarea ${id}`)?.dependencies, [])
})

Then('las dos tareas siguen dibujadas con una sola dependencia entre ellas', function (this: GanttWorld) {
  assert.equal(engine().tasks.length, 2)
  assert.equal(engine().tasks.flatMap((entry) => entry.dependencies).length, 1)
})

Then('el diagrama no dibuja esa tarea', function (this: GanttWorld) {
  assert.equal(engine().tasks.length, 1)
})

Then('la biblioteca recibió el nombre sin caracteres de marcado', function (this: GanttWorld) {
  assert.doesNotMatch(engine().tasks[0].name, /[<>"']/)
})

Then('el evento de cambio trae el id {string}', function (this: GanttWorld, id: string) {
  assert.equal((last(this, 'task-change')?.[0] as { id: string }).id, id)
})

Then('el diagrama no emitió cambios de fechas', function (this: GanttWorld) {
  assert.equal(this.view.emitted('task-change'), undefined)
})

Then('el diagrama no emitió ninguna dependencia nueva', function (this: GanttWorld) {
  assert.equal(this.view.emitted('dependency-add'), undefined)
})

Then('la biblioteca frappe-gantt no se ha cargado', function (this: GanttWorld) {
  assert.equal(this.loads, 0)
})

Then('el diagrama muestra la alerta {string}', function (this: GanttWorld, text: string) {
  assert.equal(this.view.get('[role="alert"]').text(), text)
})

Then('la primera barra se anuncia como {string}', function (this: GanttWorld, text: string) {
  assert.equal(bar(this, 0).attributes('aria-label'), text)
})

Then('el diagrama emitió el cambio de fechas de la segunda tarea', function (this: GanttWorld) {
  assert.deepEqual(last(this, 'task-change'), [{ id: 'b', start: '2026-12-02', end: '2026-12-06' }])
})

Then('el diagrama emitió quitar la dependencia de la segunda tarea sobre la primera', function (this: GanttWorld) {
  assert.deepEqual(last(this, 'dependency-remove'), [{ id: 'b', dependsOn: 'a' }])
})

Then('el evento de cambio trae las fechas desplazadas un día', function (this: GanttWorld) {
  assert.deepEqual(last(this, 'task-change'), [{ id: 'a', start: '2026-12-02', end: '2026-12-05' }])
})

Then('el diagrama emitió agregar la dependencia de la tercera tarea sobre la primera', function (this: GanttWorld) {
  assert.deepEqual(last(this, 'dependency-add'), [{ id: 'c', dependsOn: 'a' }])
})

Then('la biblioteca se cargó una sola vez', function (this: GanttWorld) {
  assert.equal(this.loads, 1)
})

const resources = [
  { id: 'r1', name: 'Sala A' },
  { id: 'r2', name: 'Sala B' },
]
const meeting = (id: string, start: string, end: string, extra: Partial<SchedulerEvent> = {}): SchedulerEvent => ({
  id,
  resourceId: 'r1',
  title: id,
  start: `2026-12-14T${start}`,
  end: `2026-12-14T${end}`,
  ...extra,
})

async function openAgenda(world: GanttWorld, events: SchedulerEvent[], props: Record<string, unknown> = {}) {
  world.view = mount(NebulaResourceScheduler, { props: { resources, events, date: '2026-12-14', ...props }, attachTo: document.body })
  await flushPromises()
}

async function openChart(world: GanttWorld, nodes: OrgNode[]) {
  world.view = mount(NebulaOrgChart, { props: { nodes }, attachTo: document.body })
  await flushPromises()
}

const person = (id: string, parentId: string | null): OrgNode => ({ id, parentId, name: `Persona ${id}` })
const agendaBlocks = (world: GanttWorld) => world.view.findAll('button.block')
const agendaColumns = (world: GanttWorld) => world.view.findAll('.head [role="columnheader"]').length - 1
const chartItems = (world: GanttWorld) => world.view.findAll('[role="treeitem"]')

Given('una agenda de recursos con un evento que termina antes de empezar', async function (this: GanttWorld) {
  await openAgenda(this, [meeting('ok', '09:00', '10:00'), meeting('mal', '11:00', '10:00')])
})

Given('una agenda de recursos con dos eventos traslapados en la vista {string}', async function (this: GanttWorld, view: SchedulerView) {
  await openAgenda(this, [meeting('uno', '09:00', '11:00'), meeting('dos', '10:00', '12:00')], { view })
})

Given('una agenda de recursos con eventos en la vista {string}', async function (this: GanttWorld, view: SchedulerView) {
  await openAgenda(this, [meeting('uno', '09:00', '11:00')], { view })
})

Given(
  'una agenda de recursos en la vista {string} con inicio a las {int} y fin a las {int}',
  async function (this: GanttWorld, view: SchedulerView, start: number, end: number) {
    await openAgenda(this, [], { view, dayStartHour: start, dayEndHour: end })
  },
)

Given('una agenda de recursos con un evento del lunes por la tarde al miércoles por la mañana', async function (this: GanttWorld) {
  await openAgenda(this, [{ id: 'largo', resourceId: 'r1', title: 'Largo', start: '2026-12-14T16:00', end: '2026-12-16T09:00' }])
})

Given('una agenda de recursos en inglés con región {string}', async function (this: GanttWorld, region: string) {
  setLocale('en')
  await openAgenda(this, [], { region })
})

Given('un organigrama con un nodo cuyo jefe no existe', async function (this: GanttWorld) {
  await openChart(this, [person('a', null), person('b', 'a'), person('c', 'nadie')])
})

Given('un organigrama con dos personas que son jefes una de la otra', async function (this: GanttWorld) {
  await openChart(this, [person('ok', null), person('a', 'b'), person('b', 'a')])
})

Given('un organigrama sin nodos', async function (this: GanttWorld) {
  await openChart(this, [])
})

Given('un organigrama de 3 niveles', async function (this: GanttWorld) {
  await openChart(this, [person('a', null), person('b', 'a'), person('c', 'a'), person('d', 'b')])
})

Given('el módulo del organigrama importado sin montar', function (this: GanttWorld) {
  installEngine(this)
  assert.ok(orgEntry.NebulaOrgChart)
})

When('se elige la vista {string}', async function (this: GanttWorld, label: string) {
  const option = this.view.findAll('[role="radio"]').find((candidate) => candidate.text() === label)
  assert.ok(option, `falta la vista ${label}`)
  await option.trigger('click')
})

When('se pulsa la flecha izquierda en la raíz', async function (this: GanttWorld) {
  await chartItems(this)[0].trigger('keydown', { key: 'ArrowLeft', bubbles: true })
})

When('se pulsa la flecha derecha en la raíz', async function (this: GanttWorld) {
  await chartItems(this)[0].trigger('keydown', { key: 'ArrowRight', bubbles: true })
})

Then('la agenda reporta el error {string}', function (this: GanttWorld, reason: string) {
  assert.deepEqual(
    this.view.emitted('error')?.map((entry) => entry[0]),
    [reason],
  )
})

Then('la agenda dibuja {int} evento(s)', function (this: GanttWorld, count: number) {
  assert.equal(agendaBlocks(this).length, count)
})

Then('los dos eventos ocupan los carriles {int} y {int}', function (this: GanttWorld, first: number, second: number) {
  const lanes = agendaBlocks(this).map((block) => block.attributes('style'))
  assert.match(lanes[0] ?? '', new RegExp(`--lane: ${first}`))
  assert.match(lanes[1] ?? '', new RegExp(`--lane: ${second}`))
})

Then('la agenda muestra {int} columnas', function (this: GanttWorld, count: number) {
  assert.equal(agendaColumns(this), count)
})

Then('la agenda emitió el cambio a la vista {string}', function (this: GanttWorld, view: string) {
  assert.deepEqual(last(this, 'update:view'), [view])
})

Then('la primera columna de la semana es el {int}', function (this: GanttWorld, day: number) {
  assert.match(this.view.findAll('.head [role="columnheader"]')[1].text(), new RegExp(String(day)))
})

Then('la agenda se llama {string}', function (this: GanttWorld, name: string) {
  assert.equal(this.view.get('[role="grid"]').attributes('aria-label'), name)
})

Then('el organigrama reporta el error {string}', function (this: GanttWorld, reason: string) {
  assert.deepEqual(
    this.view.emitted('error')?.map((entry) => entry[0]),
    [reason],
  )
})

Then('el organigrama tiene {int} nodos de primer nivel', function (this: GanttWorld, count: number) {
  assert.equal(this.view.findAll('[role="treeitem"][aria-level="1"]').length, count)
})

Then('el organigrama dibuja {int} nodos', function (this: GanttWorld, count: number) {
  assert.equal(chartItems(this).length, count)
})

Then('el organigrama muestra {string}', function (this: GanttWorld, text: string) {
  assert.equal(this.view.get('.empty').text(), text)
})

Then('las fuentes del organigrama y de la agenda no mencionan frappe-gantt', function () {
  const base = resolve(__dirname, '../../packages/ui/src')
  for (const file of [
    'entries/org-chart.ts',
    'entries/resource-scheduler.ts',
    'components/NebulaOrgChart.vue',
    'components/internal/OrgBranch.vue',
    'components/NebulaResourceScheduler.vue',
  ]) {
    assert.doesNotMatch(readFileSync(resolve(base, file), 'utf8'), /frappe-gantt/)
  }
})
