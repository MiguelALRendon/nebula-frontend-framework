import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { Given, Then } from '@cucumber/cucumber'
import { coupled, coupledFiles } from '../support/demo-coupling'

interface ExtractionWorld {
  source?: string
  index?: string
}

const SHELL = ['NebulaSidebar', 'NebulaTopbar', 'NebulaTabStrip', 'NebulaAppContainer', 'NebulaTable']
const missing = (index: string) => SHELL.filter((name) => !index.includes(`export { default as ${name} }`))
const libraryIndex = () => readFileSync('packages/ui/src/index.ts', 'utf8')

Given('una fuente de la librería que importa {string}', function (this: ExtractionWorld, path: string) {
  this.source = `import { projects } from '${path}'`
})

Given('un índice de la librería sin {string}', function (this: ExtractionWorld, name: string) {
  this.index = libraryIndex().replace(`export { default as ${name} }`, '')
})

Given('las fuentes de la librería', function () {})

Given('el índice de la librería', function (this: ExtractionWorld) {
  this.index = libraryIndex()
})

Then('la comprobación de aislamiento la marca como acoplada', function (this: ExtractionWorld) {
  assert.notDeepEqual(coupled(this.source!), [])
})

Then('se informa que falta {string}', function (this: ExtractionWorld, name: string) {
  assert.deepEqual(missing(this.index!), [name])
})

Then('ninguna está acoplada a la demo', function () {
  assert.deepEqual(coupledFiles('packages/ui/src'), [])
})

Then('no falta ningún componente', function (this: ExtractionWorld) {
  assert.deepEqual(missing(this.index!), [])
})

Then('cada componente tiene su archivo', function () {
  assert.deepEqual(
    SHELL.filter((name) => !existsSync(`packages/ui/src/components/${name}.vue`)),
    [],
  )
})
