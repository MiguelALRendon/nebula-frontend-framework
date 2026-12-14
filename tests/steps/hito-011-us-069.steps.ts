import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Given, Then } from '@cucumber/cucumber'
import { sourcesIn } from '../support/demo-coupling'

const DEMO = 'apps/demo/src'
const read = (file: string) => readFileSync(join(DEMO, file), 'utf8')
const matching = (pattern: RegExp) => sourcesIn(DEMO).filter((file) => pattern.test(read(file)))

Given('las fuentes de la demo', function () {
  assert.ok(sourcesIn(DEMO).length > 20)
})

Then('ninguna menciona las copias locales de la carcasa', function () {
  assert.deepEqual(matching(/components\/layout|\b(AppSidebar|AppTopbar|TabStrip|NavNode)\b/), [])
})

Then('la carpeta de la carcasa local no existe', function () {
  assert.equal(existsSync(join(DEMO, 'components/layout')), false)
})

Then('ninguna importa un componente de la librería con alias', function () {
  assert.deepEqual(matching(/(import|export)\s*(type\s+)?\{[^}]*\bas\b[^}]*\}|Nebula\w*\s+as\s+\w+\s*[,}]/), [])
})

Then('la regla global de la página no oculta el desbordamiento', function () {
  const body = /^body \{[^}]*\}/m.exec(readFileSync('packages/tokens/css/base.css', 'utf8'))
  assert.ok(body)
  assert.doesNotMatch(body[0], /overflow/)
})

Then('la demo conserva sus adaptadores, datos, estado y {int} vistas', function (views: number) {
  const kept = [
    'data/mock.ts',
    'data/navTree.ts',
    'stores/workspace.ts',
    'stores/ui.ts',
    'stores/filters.ts',
    'components/UserAvatar.vue',
    'components/UserAvatarStack.vue',
  ]
  assert.deepEqual(
    kept.filter((file) => !existsSync(join(DEMO, file))),
    [],
  )
  assert.equal(readdirSync(join(DEMO, 'views')).filter((file) => file.endsWith('.vue')).length, views)
})

Then('la librería no incorpora ningún adaptador de la demo', function () {
  assert.deepEqual(
    readdirSync('packages/ui/src/components').filter((file) => /project|client|userAvatar/i.test(file)),
    [],
  )
})

Then('{string} usa {string}', function (file: string, names: string) {
  const source = read(file)
  assert.deepEqual(
    names.split(', ').filter((name) => !new RegExp(`<${name}[\\s>/]`).test(source)),
    [],
  )
})
