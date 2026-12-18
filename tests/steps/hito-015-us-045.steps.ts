import assert from 'node:assert/strict'
import { After, Given, Then } from '@cucumber/cucumber'
import { mount, type VueWrapper } from '@vue/test-utils'
import NebulaActivityFeed from '../../packages/ui/src/components/NebulaActivityFeed.vue'
import NebulaDiffViewer from '../../packages/ui/src/components/NebulaDiffViewer.vue'

interface ComparisonWorld {
  diff: VueWrapper
  feed: VueWrapper
}

After({ tags: '@comparacion-us045' }, function (this: ComparisonWorld) {
  this.diff?.unmount()
  this.feed?.unmount()
  document.body.innerHTML = ''
})

const compare = (world: ComparisonWorld, fields: unknown[]) => {
  world.diff = mount(NebulaDiffViewer, { props: { fields }, attachTo: document.body })
}
const showFeed = (world: ComparisonWorld, times: string[]) => {
  world.feed = mount(NebulaActivityFeed, {
    props: { events: times.map((at, index) => ({ id: index, at, text: `evento ${index}` })) },
    attachTo: document.body,
  })
}

Given('un campo comparado con antes {string} y después {string}', function (this: ComparisonWorld, before: string, after: string) {
  compare(this, [{ key: 'a', label: 'Campo', before, after }])
})

Given('un campo comparado con antes vacío y después {string}', function (this: ComparisonWorld, after: string) {
  compare(this, [{ key: 'a', label: 'Campo', before: '', after }])
})

Given('un campo comparado con antes {string} y después vacío', function (this: ComparisonWorld, before: string) {
  compare(this, [{ key: 'a', label: 'Campo', before, after: null }])
})

Given('un campo numérico comparado con antes NaN y después {int}', function (this: ComparisonWorld, after: number) {
  compare(this, [{ key: 'a', label: 'Campo', kind: 'number', before: Number.NaN, after }])
})

Given('un campo numérico comparado con antes NaN y después NaN', function (this: ComparisonWorld) {
  compare(this, [{ key: 'a', label: 'Campo', kind: 'number', before: Number.NaN, after: Number.NaN }])
})

Given('una comparación con {int} campos y {int} cambios', function (this: ComparisonWorld, fields: number, changes: number) {
  compare(
    this,
    Array.from({ length: fields }, (_, index) => ({ key: `k${index}`, label: `Campo ${index}`, before: 'a', after: index < changes ? 'b' : 'a' })),
  )
})

Given('un flujo con eventos a las {string} y a las {string}', function (this: ComparisonWorld, first: string, second: string) {
  showFeed(this, [first, second])
})

Given('un flujo sin eventos', function (this: ComparisonWorld) {
  showFeed(this, [])
})

Then('la comparación marca la fila como {string} con el texto {string}', function (this: ComparisonWorld, change: string, text: string) {
  const row = this.diff.find('tbody tr')
  assert.equal(row.attributes('data-change'), change)
  assert.ok(row.find('.change').text().includes(text))
})

Then('la comparación tiene {int} filas y {int} con cambio con icono y texto', function (this: ComparisonWorld, rows: number, changed: number) {
  assert.equal(this.diff.findAll('tbody tr').length, rows)
  const tags = this.diff.findAll('.tag')
  assert.equal(tags.length, changed)
  for (const tag of tags) {
    assert.ok(tag.find('svg').exists())
    assert.notEqual(tag.find('.text').text(), '')
  }
})

Then('el flujo tiene {int} días y el primero contiene el evento {int}', function (this: ComparisonWorld, days: number, index: number) {
  const groups = this.feed.findAll('.day')
  assert.equal(groups.length, days)
  assert.equal(groups[0].find('.text').text(), `evento ${index}`)
})

Then('el flujo tiene {int} eventos', function (this: ComparisonWorld, count: number) {
  assert.equal(this.feed.findAll('.event').length, count)
})

Then('el flujo muestra el texto vacío {string}', function (this: ComparisonWorld, text: string) {
  assert.equal(this.feed.find('.empty').text(), text)
  assert.equal(this.feed.find('.feed').exists(), false)
})

Then('el flujo muestra el día más reciente primero', function (this: ComparisonWorld) {
  const texts = this.feed.findAll('.text').map((node) => node.text())
  assert.deepEqual(texts, ['evento 1', 'evento 0'])
  assert.equal(this.feed.findAll('h3').length, 2)
})
