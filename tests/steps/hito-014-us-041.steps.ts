import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaCalendarHeatmap from '../../packages/ui/src/components/NebulaCalendarHeatmap.vue'
import NebulaHeatmapChart from '../../packages/ui/src/components/NebulaHeatmapChart.vue'
import NebulaRadarChart from '../../packages/ui/src/components/NebulaRadarChart.vue'
import NebulaScatterChart from '../../packages/ui/src/components/NebulaScatterChart.vue'
import NebulaTreemapChart from '../../packages/ui/src/components/NebulaTreemapChart.vue'

interface HeatWorld {
  view: VueWrapper
  regional: Record<string, VueWrapper>
}

After({ tags: '@graficas-calor-jerarquia' }, function (this: HeatWorld) {
  this.view?.unmount()
  for (const view of Object.values(this.regional ?? {})) view.unmount()
  document.body.innerHTML = ''
})

const calendar = (year: number, days: { date: string; value: number }[], region?: string) =>
  mount(NebulaCalendarHeatmap, { props: { year, days, region, ariaLabel: 'Prueba' } })

Given('un mapa de calor de {int} filas por {int} columnas con una celda nula', function (this: HeatWorld, rows: number, cols: number) {
  const values = Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (__, col) => (row === 0 && col === 0 ? null : row + col)))
  this.view = mount(NebulaHeatmapChart, {
    props: { rows: values.map((_, row) => `F${row}`), cols: values[0].map((_, col) => `C${col}`), values, ariaLabel: 'Prueba' },
  })
})

Given('un mapa de calor con {int} celdas de color propio', function (this: HeatWorld, count: number) {
  const colors = Array.from({ length: count }, (_, index) => `rgb(${index} 30 30)`)
  this.view = mount(NebulaHeatmapChart, {
    props: { rows: ['A'], cols: colors.map((_, index) => `C${index}`), values: [colors.map((_, index) => index)], cellColors: [colors], ariaLabel: 'Prueba' },
  })
})

Given('un árbol de áreas con los valores {string}', function (this: HeatWorld, values: string) {
  const nodes = values.split(',').map((value, index) => ({ id: `n${index}`, label: `N${index}`, value: Number(value) }))
  this.view = mount(NebulaTreemapChart, { props: { nodes, ariaLabel: 'Prueba' } })
})

Given('un radar con {int} ejes', function (this: HeatWorld, count: number) {
  const axes = Array.from({ length: count }, (_, index) => `E${index}`)
  this.view = mount(NebulaRadarChart, { props: { axes, series: [{ id: 'a', label: 'A', values: axes.map(() => 1) }], ariaLabel: 'Prueba' } })
})

Given('una dispersión con un punto de coordenada no finita', function (this: HeatWorld) {
  this.view = mount(NebulaScatterChart, { props: { points: [{ id: 'a', x: Number.NaN, y: 1 }], ariaLabel: 'Prueba' } })
})

Given('una dispersión con {int} puntos', function (this: HeatWorld, count: number) {
  const points = Array.from({ length: count }, (_, index) => ({ id: `p${index}`, x: index, y: index * 2 }))
  this.view = mount(NebulaScatterChart, { props: { points, ariaLabel: 'Prueba' } })
})

Given('un calendario del año {int}', function (this: HeatWorld, year: number) {
  this.view = calendar(year, [])
})

Given('un calendario del año {int} con las fechas {string}', function (this: HeatWorld, year: number, dates: string) {
  this.view = calendar(
    year,
    dates.split(',').map((date) => ({ date, value: 4 })),
  )
})

Given('un calendario del año {int} en la región {string}', function (this: HeatWorld, year: number, region: string) {
  this.regional = { ...this.regional, [region]: calendar(year, [], region) }
})

Then('el mapa de calor no contiene NaN', function (this: HeatWorld) {
  assert.ok(!this.view.html().includes('NaN'))
})

Then('el mapa de calor tiene {int} celdas vacías', function (this: HeatWorld, count: number) {
  assert.equal(this.view.findAll('rect.blank').length, count)
})

Then('el mapa de calor usa {int} colores distintos', function (this: HeatWorld, count: number) {
  const colors = this.view.findAll('rect.cell').map((cell) => (cell.element as SVGElement).style.fill)
  assert.equal(new Set(colors).size, count)
})

Then('el árbol de áreas tiene {int} rectángulos', function (this: HeatWorld, count: number) {
  assert.equal(this.view.findAll('rect.tile').length, count)
})

Then('el radar muestra {string}', function (this: HeatWorld, text: string) {
  assert.equal(this.view.find('.chart-empty').text(), text)
})

Then('la dispersión muestra el estado vacío', function (this: HeatWorld) {
  assert.equal(this.view.find('.chart-empty').text(), 'Sin datos para mostrar')
})

Then('la dispersión tiene {int} puntos dibujados', function (this: HeatWorld, count: number) {
  assert.equal(this.view.findAll('circle.dot').length, count)
})

Then('el calendario tiene {int} celdas', function (this: HeatWorld, count: number) {
  assert.equal(this.view.findAll('rect.cell').length, count)
})

Then('el calendario tiene {int} celdas con dato', function (this: HeatWorld, count: number) {
  assert.equal(this.view.findAll('rect.cell:not(.blank)').length, count)
})

Then('el primero de enero cae {int} fila más abajo en {string} que en {string}', function (this: HeatWorld, rows: number, later: string, earlier: string) {
  const top = (region: string) => Number(this.regional[region].find('[data-mark="d2025-01-01"]').attributes('y'))
  assert.equal(top(later) - top(earlier), rows * 28)
})
