import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaLoader from '../../packages/ui/src/components/NebulaLoader.vue'
import NebulaBarChart from '../../packages/ui/src/charts/NebulaBarChart.vue'
import { createI18n, NEBULA_I18N, type NebulaLocale } from '../../packages/ui/src/utils/i18n'
import { formatDate } from '../../packages/ui/src/utils/region'

const UI = resolve(__dirname, '../../packages/ui')
const COMPONENTS = [
  'Button',
  'Icon',
  'Loader',
  'Badge',
  'Avatar',
  'AvatarStack',
  'Progress',
  'Skeleton',
  'Card',
  'Field',
  'Select',
  'DatePicker',
  'ObjectPicker',
  'Switch',
  'Checkbox',
  'Segmented',
  'Dialog',
  'FloatingWindow',
  'FloatingBar',
  'GlassMenu',
  'ToastHost',
  'TooltipHost',
  'AreaChart',
  'BarChart',
  'DonutChart',
  'Sparkline',
].map((name) => `Nebula${name}`)

interface TextWorld {
  wrapper?: VueWrapper
  locale?: NebulaLocale
  formatted?: string[]
  names?: string[]
}

const provide = (locale: NebulaLocale) => ({ [NEBULA_I18N as symbol]: createI18n({ locale }) })
const nameOf = (world: TextWorld): string | undefined => world.wrapper!.attributes('aria-label')
const hasStory = (name: string): boolean => ['components', 'charts'].some((folder) => existsSync(resolve(UI, 'src', folder, `${name}.story.vue`)))

After(function (this: TextWorld) {
  this.wrapper?.unmount()
})

Given('el cargador con la etiqueta propia {string} en inglés', function (this: TextWorld, label: string) {
  this.wrapper = mount(NebulaLoader, { props: { label }, global: { provide: provide('en') } })
})

Given('el cargador sin etiqueta propia en español', function (this: TextWorld) {
  this.locale = 'es'
  this.wrapper = mount(NebulaLoader, { global: { provide: provide('es') } })
})

When('el cargador pasa a inglés', function (this: TextWorld) {
  this.wrapper?.unmount()
  this.wrapper = mount(NebulaLoader, { global: { provide: provide('en') } })
})

Then('el cargador se nombra {string}', function (this: TextWorld, expected: string) {
  assert.equal(nameOf(this), expected)
})

Given('la gráfica de barras con las series {string} y {string} en inglés', function (this: TextWorld, a: string, b: string) {
  this.wrapper = mount(NebulaBarChart, { props: { labels: ['x'], a: [1], b: [2], aName: a, bName: b }, global: { provide: provide('en') } })
})

Then('la gráfica de barras se nombra {string}', function (this: TextWorld, expected: string) {
  assert.equal(this.wrapper!.find('.bars').attributes('aria-label'), expected)
})

When('se da formato a la fecha {string} en las regiones {string} y {string}', function (this: TextWorld, iso: string, first: string, second: string) {
  const options = { day: '2-digit', month: '2-digit', year: 'numeric' } as const
  this.formatted = [formatDate(iso, options, { region: first }), formatDate(iso, options, { region: second })]
})

Then('ambos resultados son distintos', function (this: TextWorld) {
  assert.notEqual(this.formatted![0], this.formatted![1])
})

Then('la región {string} pone el mes antes del día', function (this: TextWorld, region: string) {
  assert.equal(region, 'us')
  assert.match(this.formatted![1], /^12\/19\/2026$/)
})

Given('la lista de los 26 componentes existentes', function (this: TextWorld) {
  this.names = COMPONENTS
  assert.equal(this.names.length, 26)
})

Then('cada componente tiene {string}', function (this: TextWorld, pattern: string) {
  const missing = this.names!.filter((name) => !existsSync(resolve(UI, pattern.replace('<nombre>', name))))
  assert.deepEqual(missing, [])
})

Then('cada componente tiene una historia junto al código', function (this: TextWorld) {
  const missing = this.names!.filter((name) => !hasStory(name))
  assert.deepEqual(missing, [])
})
