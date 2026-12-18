import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaBulletChart from '../../packages/ui/src/components/NebulaBulletChart.vue'
import NebulaFunnelChart from '../../packages/ui/src/components/NebulaFunnelChart.vue'
import NebulaGaugeChart from '../../packages/ui/src/components/NebulaGaugeChart.vue'
import NebulaWaterfallChart from '../../packages/ui/src/components/NebulaWaterfallChart.vue'

interface ChartWorld {
  view: VueWrapper
}

After({ tags: '@graficas-medidor-embudo' }, function (this: ChartWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

const levels = [
  { upTo: 40, label: 'Crítico', status: 'vencido' },
  { upTo: 70, label: 'Atención', status: 'por-vencer' },
  { upTo: 100, label: 'Bien', status: 'aprobado' },
]

Given('un medidor con el valor {int} entre {int} y {int}', function (this: ChartWorld, value: number, min: number, max: number) {
  this.view = mount(NebulaGaugeChart, { props: { value, min, max, thresholds: [], ariaLabel: 'Prueba' } })
})

Given('un medidor con el umbral {string} de sub-estado {string}', function (this: ChartWorld, label: string, status: string) {
  this.view = mount(NebulaGaugeChart, { props: { value: 5, thresholds: [{ upTo: 50, label, status }], ariaLabel: 'Prueba' } })
})

Given('un medidor con umbrales de estado y el valor {int}', function (this: ChartWorld, value: number) {
  this.view = mount(NebulaGaugeChart, { props: { value, thresholds: levels, ariaLabel: 'Prueba' } })
})

Given('un embudo con las etapas {string}', function (this: ChartWorld, values: string) {
  const stages = values.split(',').map((value, index) => ({ id: `e${index}`, label: `E${index}`, value: Number(value) }))
  this.view = mount(NebulaFunnelChart, { props: { stages, ariaLabel: 'Prueba' } })
})

Given('un embudo con {int} etapas de color propio', function (this: ChartWorld, count: number) {
  const stages = Array.from({ length: count }, (_, index) => ({ id: `e${index}`, label: `E${index}`, value: 100 - index, color: `rgb(${index} 20 20)` }))
  this.view = mount(NebulaFunnelChart, { props: { stages, ariaLabel: 'Prueba' } })
})

Given('una cascada con los pasos {string}', function (this: ChartWorld, values: string) {
  const list = values.split(',').map(Number)
  const steps = list.map((value, index) => ({
    id: `p${index}`,
    label: `P${index}`,
    value,
    kind: index === 0 || index === list.length - 1 ? ('total' as const) : ('delta' as const),
  }))
  this.view = mount(NebulaWaterfallChart, { props: { steps, ariaLabel: 'Prueba' } })
})

Given('una bala con valor NaN y meta {int}', function (this: ChartWorld, target: number) {
  this.view = mount(NebulaBulletChart, { props: { value: Number.NaN, target, ranges: [], label: 'Prueba' } })
})

Then('el medidor muestra {int}', function (this: ChartWorld, value: number) {
  assert.equal(Number(this.view.find('.reading').text().replace(/\D/g, '')), value)
})

Then('el medidor no contiene NaN', function (this: ChartWorld) {
  assert.ok(!this.view.html().includes('NaN'))
})

Then('el medidor muestra la etiqueta {string} sin icono de estado', function (this: ChartWorld, label: string) {
  assert.equal(this.view.find('.level span').text(), label)
  assert.equal(this.view.find('.level svg').exists(), false)
})

Then('el medidor tiene {int} umbrales con icono y texto', function (this: ChartWorld, count: number) {
  const items = this.view.findAll('.level')
  assert.equal(items.length, count)
  assert.ok(items.every((item) => item.find('svg').exists() && item.find('span').text() !== ''))
})

Then('el embudo no contiene NaN ni Infinity', function (this: ChartWorld) {
  assert.ok(!/NaN|Infinity/.test(this.view.html()))
})

Then('el embudo muestra {int} conversiones', function (this: ChartWorld, count: number) {
  assert.equal(this.view.findAll('.figures small').length, count)
})

Then('el embudo usa {int} colores distintos', function (this: ChartWorld, count: number) {
  const colors = this.view.findAll('polygon').map((shape) => (shape.element as SVGElement).style.fill)
  assert.equal(new Set(colors).size, count)
})

Then('la cascada tiene {int} iconos de variación', function (this: ChartWorld, count: number) {
  assert.equal(this.view.findAll('.mark-icon').length, count)
})

Then('el último paso de la cascada llega hasta el cero', function (this: ChartWorld) {
  const bars = this.view.findAll('rect.bar')
  const first = bars[0]
  const last = bars[bars.length - 1]
  const bottom = (bar: typeof first) => Number(bar.attributes('y')) + Number(bar.attributes('height'))
  assert.ok(Math.abs(bottom(first) - bottom(last)) < 0.001)
})

Then('la bala no contiene NaN', function (this: ChartWorld) {
  assert.ok(!this.view.html().includes('NaN'))
})
