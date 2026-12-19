import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaBadge from '../../packages/ui/src/components/NebulaBadge.vue'
import NebulaSparkline from '../../packages/ui/src/charts/NebulaSparkline.vue'
import { setLocale } from '../../packages/ui/src/utils/i18n'

const UI = resolve(__dirname, '../../packages/ui/src')
const TOKENS = resolve(__dirname, '../../packages/tokens/css/tokens.css')
const MIN_TARGET = 24
const COMPACT_TARGETS = ['--h-option', '--h-seg', '--sw-w', '--sw-h', '--check-size', '--day-size', '--tap', '--h-control-sm']

interface DensityWorld {
  tokens?: { comfortable: Map<string, string>; compact: Map<string, string> }
  source?: string
  wrapper?: VueWrapper
}

const read = (relative: string): string => readFileSync(resolve(UI, relative), 'utf8')
const px = (value: string | undefined): number => Number.parseFloat(value ?? '')

function declarations(css: string, selector: string): Map<string, string> {
  const block = new RegExp(`${selector.replace(/[[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`, 'g')
  return new Map(
    [...css.matchAll(block)].flatMap((match) =>
      match[1]
        .split(';')
        .flatMap((line) => (line.includes(':') ? [[line.split(':')[0].trim(), line.slice(line.indexOf(':') + 1).trim()] as [string, string]] : [])),
    ),
  )
}

function styleOf(relative: string): string {
  return [...read(relative).matchAll(/<style(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('\n')
}

After(function (this: DensityWorld) {
  this.wrapper?.unmount()
  setLocale('es')
})

Given('los tokens de densidad de la librería', function (this: DensityWorld) {
  const css = readFileSync(TOKENS, 'utf8')
  const root = new Map([...declarations(css, ':root'), ...declarations(css, ":root,\n[data-density='comfortable']")])
  const compact = declarations(css, "[data-density='compact']")
  this.tokens = { comfortable: root, compact: new Map([...root, ...compact]) }
})

Then('en compacto {string} es menor que en cómodo', function (this: DensityWorld, token: string) {
  assert.ok(this.tokens)
  assert.ok(px(this.tokens.compact.get(token)) < px(this.tokens.comfortable.get(token)), token)
})

Then('el botón toma su alto de {string}', function (token: string) {
  assert.match(styleOf('components/NebulaButton.vue'), new RegExp(`--h:\\s*var\\(${token}\\)`))
})

Then('las opciones del selector toman su alto de {string}', function (token: string) {
  assert.match(styleOf('components/NebulaSelect.vue'), new RegExp(`min-height:\\s*var\\(${token}\\)`))
})

Then('en compacto cada objetivo táctil declarado mide al menos 24 px', function (this: DensityWorld) {
  assert.ok(this.tokens)
  for (const token of COMPACT_TARGETS) assert.ok(px(this.tokens.compact.get(token)) >= MIN_TARGET, token)
})

Then('los controles pequeños declaran un mínimo con {string}', function (token: string) {
  for (const file of ['components/NebulaSwitch.vue', 'components/NebulaCheckbox.vue', 'components/NebulaSegmented.vue']) {
    assert.match(styleOf(file), new RegExp(`min-(width|height):\\s*var\\(${token}\\)`), file)
  }
})

Then('los días del calendario declaran cifras tabulares', function () {
  assert.match(styleOf('components/internal/CalendarGrid.vue'), /font-variant-numeric:\s*tabular-nums/)
})

Then('la leyenda de la dona marca sus valores como tabulares', function () {
  assert.match(read('charts/NebulaDonutChart.vue'), /<b class="n-num">/)
})

Then('el contador del grupo de avatares marca su cifra como tabular', function () {
  assert.match(read('components/NebulaAvatarStack.vue'), /class="more n-num"/)
})

Given('el código fuente del distintivo', function (this: DensityWorld) {
  this.source = read('components/NebulaBadge.vue')
})

Then('el tipo del tono no incluye {string}', function (this: DensityWorld, tone: string) {
  assert.ok(this.source)
  assert.equal(this.source.includes(tone), false)
})

Then('el tono por defecto del distintivo es {string}', function (this: DensityWorld, tone: string) {
  assert.ok(this.source)
  assert.match(this.source, new RegExp(`tone: '${tone}'`))
})

Given('el distintivo con el estado {string}', function (this: DensityWorld, status: string) {
  setLocale('es')
  this.wrapper = mount(NebulaBadge, { props: { status } })
})

Then('el distintivo muestra un icono', function (this: DensityWorld) {
  assert.ok(this.wrapper)
  assert.ok(this.wrapper.find('svg').exists())
})

Then('el distintivo muestra el texto {string}', function (this: DensityWorld, text: string) {
  assert.ok(this.wrapper)
  assert.equal(this.wrapper.text(), text)
})

Then('el distintivo usa el tono {string}', function (this: DensityWorld, tone: string) {
  assert.ok(this.wrapper)
  assert.ok(this.wrapper.classes().includes(`t-${tone}`))
})

Given('la minigráfica con tono {string}', function (this: DensityWorld, tone: string) {
  setLocale('es')
  this.wrapper = mount(NebulaSparkline, { props: { data: [1, 2, 3], tone: tone as 'up' } })
})

Then('la minigráfica usa el tono {string}', function (this: DensityWorld, tone: string) {
  assert.ok(this.wrapper)
  assert.ok(this.wrapper.classes().includes(`t-${tone}`))
})

Then('la minigráfica muestra un icono', function (this: DensityWorld) {
  assert.ok(this.wrapper)
  assert.ok(this.wrapper.findAll('svg').length > 1)
})

Then('la minigráfica declara el texto {string}', function (this: DensityWorld, text: string) {
  assert.ok(this.wrapper)
  assert.equal(this.wrapper.find('.sr-only').text(), text)
})
