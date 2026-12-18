import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaStat from '../../packages/ui/src/components/NebulaStat.vue'
import NebulaTimeline from '../../packages/ui/src/components/NebulaTimeline.vue'

interface IndicatorWorld {
  stat: VueWrapper
  timeline: VueWrapper
}

const AT = '2026-12-04T15:30:00'
const COMPONENTS = resolve(__dirname, '../../packages/ui/src/components')
const sources = () => ['NebulaStat.vue', 'NebulaTimeline.vue'].map((file) => readFileSync(resolve(COMPONENTS, file), 'utf8'))

After({ tags: '@indicadores-us043' }, function (this: IndicatorWorld) {
  this.stat?.unmount()
  this.timeline?.unmount()
  document.body.innerHTML = ''
})

const showStat = (world: IndicatorWorld, props: Record<string, unknown>) => {
  world.stat = mount(NebulaStat, { props, attachTo: document.body })
}
const events = (count: number, types = ['create', 'comment', 'close']) =>
  Array.from({ length: count }, (_, index) => ({ id: index, type: types[index % types.length], title: `Evento ${index + 1}`, at: AT }))

Given('un indicador {string} con valor {int} y tendencia {string} sin tono', function (this: IndicatorWorld, label: string, value: number, trend: string) {
  showStat(this, { label, value, trend })
})

Given('un indicador {string} con valor {int} comparado con {int}', function (this: IndicatorWorld, label: string, value: number, base: number) {
  showStat(this, { label, value, comparison: { value: base, label: 'Mes anterior' } })
})

Given('un indicador {string} con el valor de texto {string} comparado con {int}', function (this: IndicatorWorld, label: string, value: string, base: number) {
  showStat(this, { label, value, comparison: { value: base, label: 'Mes anterior' } })
})

Given('un indicador {string} con la serie {string}', function (this: IndicatorWorld, label: string, series: string) {
  showStat(this, { label, value: 5, series: series.split(',').map(Number) })
})

Given(
  'un indicador {string} con valor {int} comparado con {int} y la serie {string}',
  function (this: IndicatorWorld, label: string, value: number, base: number, series: string) {
    showStat(this, { label, value, comparison: { value: base, label: 'Mes anterior' }, series: series.split(',').map(Number) })
  },
)

Given('una línea de tiempo con {int} eventos', function (this: IndicatorWorld, count: number) {
  this.timeline = mount(NebulaTimeline, { props: { items: events(count) }, attachTo: document.body })
})

Given('una línea de tiempo con 3 eventos de los que solo el segundo tiene descripción', function (this: IndicatorWorld) {
  const items = events(3).map((item, index) => (index === 1 ? { ...item, description: 'Detalle' } : item))
  this.timeline = mount(NebulaTimeline, { props: { items }, attachTo: document.body })
})

Given('una línea de tiempo con 3 eventos de tipos distintos', function (this: IndicatorWorld) {
  this.timeline = mount(NebulaTimeline, { props: { items: events(3) }, attachTo: document.body })
})

Then('el indicador dice {string} con un icono de tendencia', function (this: IndicatorWorld, text: string) {
  const trend = this.stat.find('.trend')
  assert.equal(trend.text(), text)
  assert.ok(trend.find('svg').exists())
})

Then('la etiqueta de tendencia del indicador es neutra', function (this: IndicatorWorld) {
  assert.ok(this.stat.find('.trend').classes().includes('neutral'))
})

Then('la variación del indicador es {string}', function (this: IndicatorWorld, text: string) {
  assert.equal(this.stat.find('.delta').text().replace('Variación', '').replace(/\s/g, ''), text)
})

Then('el indicador no muestra NaN', function (this: IndicatorWorld) {
  assert.ok(!this.stat.text().includes('NaN'))
})

Then('el valor del indicador es {string}', function (this: IndicatorWorld, text: string) {
  assert.equal(this.stat.find('.num').text(), text)
})

Then('el indicador no dibuja sparkline', function (this: IndicatorWorld) {
  assert.equal(this.stat.find('.sp').exists(), false)
})

Then('el indicador dibuja sparkline', function (this: IndicatorWorld) {
  assert.equal(this.stat.find('.sp').exists(), true)
})

Then('la línea de tiempo muestra {string} y ninguna lista', function (this: IndicatorWorld, text: string) {
  assert.equal(this.timeline.find('.empty').text(), text)
  assert.equal(this.timeline.find('ol').exists(), false)
})

Then('la línea de tiempo tiene {int} nodos y {int} descripción', function (this: IndicatorWorld, nodes: number, descriptions: number) {
  assert.equal(this.timeline.findAll('li').length, nodes)
  assert.equal(this.timeline.findAll('.desc').length, descriptions)
})

Then('la línea de tiempo tiene {int} nodos de tipos {string}', function (this: IndicatorWorld, nodes: number, types: string) {
  const found = this.timeline.findAll('li')
  assert.equal(found.length, nodes)
  assert.deepEqual(
    found.map((node) => node.attributes('data-type')),
    types.split(','),
  )
})

Then('los componentes del indicador y la línea de tiempo no tienen colores ni radios propios', function () {
  for (const source of sources()) {
    const styles = source.slice(source.indexOf('<style scoped>'))
    assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(styles))
    assert.ok(!/border-radius:\s*\d/.test(styles))
  }
})

Then('los componentes del indicador y la línea de tiempo usan los tokens de altura', function () {
  for (const source of sources()) assert.ok(/var\(--h-control(-sm)?\)/.test(source))
})
