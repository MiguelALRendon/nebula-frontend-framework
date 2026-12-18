import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaComboChart from '../../packages/ui/src/components/NebulaComboChart.vue'
import NebulaHorizontalBarChart from '../../packages/ui/src/components/NebulaHorizontalBarChart.vue'
import NebulaLineChart from '../../packages/ui/src/components/NebulaLineChart.vue'
import NebulaStackedBarChart from '../../packages/ui/src/components/NebulaStackedBarChart.vue'

interface ChartWorld {
  view: VueWrapper
}

After({ tags: '@graficas-lineas-barras' }, function (this: ChartWorld) {
  this.view?.unmount()
  document.body.innerHTML = ''
})

const labels = (count: number) => Array.from({ length: count }, (_, index) => `C${index + 1}`)
const numbers = (text: string) => text.split(',').map(Number)

Given('una gráfica de líneas sin categorías ni series', function (this: ChartWorld) {
  this.view = mount(NebulaLineChart, { props: { categories: [], series: [], ariaLabel: 'Prueba' } })
})

Given('una gráfica de líneas con una categoría y el valor {int}', function (this: ChartWorld, value: number) {
  this.view = mount(NebulaLineChart, { props: { categories: ['Ene'], series: [{ id: 'a', label: 'A', values: [value] }], ariaLabel: 'Prueba' } })
})

Given('una gráfica de líneas con los valores {string}', function (this: ChartWorld, values: string) {
  const list = numbers(values)
  this.view = mount(NebulaLineChart, { props: { categories: labels(list.length), series: [{ id: 'a', label: 'A', values: list }], ariaLabel: 'Prueba' } })
})

Given('una gráfica de líneas con las series {string} y oculta {string}', function (this: ChartWorld, ids: string, hidden: string) {
  const series = ids.split(',').map((id) => ({ id, label: id, values: [1, 2, 3] }))
  this.view = mount(NebulaLineChart, { props: { categories: labels(3), series, hiddenIds: [hidden], ariaLabel: 'Prueba' } })
})

Given('una gráfica de líneas con {int} series de color propio', function (this: ChartWorld, count: number) {
  const series = Array.from({ length: count }, (_, index) => ({
    id: `s${index}`,
    label: `S${index}`,
    values: [index, index + 1],
    color: `rgb(${index} 10 10)`,
  }))
  this.view = mount(NebulaLineChart, { props: { categories: labels(2), series, ariaLabel: 'Prueba' } })
})

Given('una gráfica de barras apiladas al 100 % con las pilas {string}', function (this: ChartWorld, stacks: string) {
  this.view = stacked(stacks, 'percent')
})

Given('una gráfica de barras apiladas absoluta con las pilas {string}', function (this: ChartWorld, stacks: string) {
  this.view = stacked(stacks, 'absolute')
})

function stacked(stacks: string, mode: 'absolute' | 'percent'): VueWrapper {
  const columns = stacks.split(',').map((stack) => stack.split(':').map(Number))
  const series = [0, 1].map((at) => ({ id: `s${at}`, label: `S${at}`, values: columns.map((column) => column[at]) }))
  return mount(NebulaStackedBarChart, { props: { categories: labels(columns.length), series, mode, ariaLabel: 'Prueba' } })
}

Given('un ranking de barras horizontales {string} ordenado {string}', function (this: ChartWorld, entries: string, sort: string) {
  const items = entries.split(',').map((entry) => {
    const [label, value] = entry.split('=')
    return { id: label, label, value: Number(value) }
  })
  this.view = mount(NebulaHorizontalBarChart, { props: { items, sort: sort as 'desc', ariaLabel: 'Prueba' } })
})

Given('una gráfica combinada con la línea oculta', function (this: ChartWorld) {
  this.view = combo(['m'])
})

Given('una gráfica combinada con {int} barras y una línea', function (this: ChartWorld, count: number) {
  this.view = combo([], count)
})

function combo(hiddenIds: string[], bars = 2): VueWrapper {
  return mount(NebulaComboChart, {
    props: {
      categories: labels(3),
      bars: Array.from({ length: bars }, (_, index) => ({ id: `b${index}`, label: `B${index}`, values: [1, 2, 3] })),
      line: { id: 'm', label: 'Margen', values: [0.1, 0.2, 0.3] },
      hiddenIds,
      ariaLabel: 'Prueba',
    },
  })
}

Then('la gráfica de líneas muestra {string}', function (this: ChartWorld, text: string) {
  assert.equal(this.view.find('.chart-empty').text(), text)
})

Then('la gráfica de líneas no dibuja ninguna línea', function (this: ChartWorld) {
  assert.equal(this.view.findAll('polyline').length, 0)
})

Then('la gráfica de líneas dibuja {int} puntos y {int} líneas', function (this: ChartWorld, points: number, lines: number) {
  assert.equal(this.view.findAll('circle').length, points)
  assert.equal(this.view.findAll('polyline').length, lines)
})

Then('la gráfica de líneas dibuja {int} líneas', function (this: ChartWorld, lines: number) {
  assert.equal(this.view.findAll('polyline').length, lines)
})

Then('la gráfica de líneas usa {int} colores distintos', function (this: ChartWorld, count: number) {
  const colors = this.view.findAll('polyline').map((line) => (line.element as SVGElement).style.stroke)
  assert.equal(new Set(colors).size, count)
})

Then('la gráfica apilada tiene {int} segmentos', function (this: ChartWorld, count: number) {
  assert.equal(this.view.findAll('rect.seg').length, count)
})

Then('la gráfica apilada no contiene NaN', function (this: ChartWorld) {
  assert.ok(!this.view.html().includes('NaN'))
})

Then('el ranking muestra {string}', function (this: ChartWorld, order: string) {
  assert.equal(
    this.view
      .findAll('.row .label')
      .map((label) => label.text())
      .join(','),
    order,
  )
})

Then('la gráfica combinada no tiene eje secundario', function (this: ChartWorld) {
  assert.equal(this.view.find('.axis.secondary').exists(), false)
})

Then('la gráfica combinada tiene eje secundario', function (this: ChartWorld) {
  assert.equal(this.view.find('.axis.secondary').exists(), true)
})

Then('la gráfica combinada dibuja {int} barras y {int} líneas', function (this: ChartWorld, bars: number, lines: number) {
  assert.equal(this.view.findAll('rect.bar').length, bars)
  assert.equal(this.view.findAll('polyline').length, lines)
})
