import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Given, Then } from '@cucumber/cucumber'

const root = join(__dirname, '..', '..')
const read = (path: string): string => readFileSync(join(root, path), 'utf8')
const PACKAGES = ['packages/tokens', 'packages/ui']

interface Contexto {
  guide?: string
  workflow?: string
  manifests?: Array<Record<string, any>>
}

Given('la guía de publicación con Changesets', function (this: Contexto) {
  this.guide = read('docs/to-skills/publicar-con-changesets.md')
})

Given('los metadatos de los paquetes publicables', function (this: Contexto) {
  this.manifests = PACKAGES.map((dir) => JSON.parse(read(`${dir}/package.json`)))
})

Given('el workflow {string}', function (this: Contexto, name: string) {
  this.workflow = read(`.github/workflows/${name}`)
})

Then('la tabla clasifica {string} como {string}', function (this: Contexto, change: string, kind: string) {
  const row = (this.guide ?? '').split('\n').find((line) => line.startsWith('|') && line.includes(change))
  assert.ok(row, `sin fila para: ${change}`)
  assert.ok(row.trim().endsWith(`| \`${kind}\` |`), row)
})

Then('ambos nombres empiezan por {string}', function (this: Contexto, prefix: string) {
  for (const manifest of this.manifests ?? []) assert.ok(String(manifest.name).startsWith(prefix), manifest.name)
})

Then('el ADR {string} está aceptado', function (file: string) {
  assert.match(read(`docs/adr/${file}`), /^---\nstatus: accepted\n/)
})

Then('ejecuta {string} solo en pull request y fuera de {string}', function (this: Contexto, command: string, branch: string) {
  const workflow = this.workflow ?? ''
  const at = workflow.indexOf(command)
  assert.ok(at > 0, `falta ${command}`)
  const step = workflow.slice(workflow.lastIndexOf('- name:', at), at)
  assert.ok(step.includes("github.event_name == 'pull_request'"))
  assert.ok(step.includes(`github.head_ref != '${branch}'`))
})

Then('ejecuta {string} en pull request', function (this: Contexto, command: string) {
  const workflow = this.workflow ?? ''
  const at = workflow.indexOf(command)
  assert.ok(at > 0, `falta ${command}`)
  assert.ok(workflow.slice(workflow.lastIndexOf('- name:', at), at).includes("github.event_name == 'pull_request'"))
})

function job(workflow: string, name: string): string {
  const start = workflow.indexOf(`\n  ${name}:`)
  assert.ok(start >= 0, `sin job ${name}`)
  const rest = workflow.slice(start + 1)
  const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/)
  return next < 0 ? rest : rest.slice(0, next + 1)
}

Then('el job {string} usa el entorno {string}', function (this: Contexto, name: string, environment: string) {
  assert.match(job(this.workflow ?? '', name), new RegExp(`environment: ${environment}\\b`))
})

Then('el job {string} declara {string}', function (this: Contexto, name: string, text: string) {
  assert.ok(job(this.workflow ?? '', name).includes(text))
})

Then('el job {string} no declara {string}', function (this: Contexto, name: string, text: string) {
  assert.ok(!job(this.workflow ?? '', name).includes(text))
})

Then('no usa provenance', function (this: Contexto) {
  assert.doesNotMatch(this.workflow ?? '', /--provenance|NPM_CONFIG_PROVENANCE/)
})

Then('se dispara solo con {string}', function (this: Contexto, trigger: string) {
  assert.match(this.workflow ?? '', new RegExp(`^on: ${trigger}$`, 'm'))
})

Then('no referencia ningún secreto de npm', function (this: Contexto) {
  const workflow = this.workflow ?? ''
  assert.doesNotMatch(workflow, /NPM_TOKEN/)
  for (const match of workflow.matchAll(/secrets\.(\w+)/g)) {
    assert.ok(['GITHUB_TOKEN', 'RELEASE_PR_TOKEN'].includes(match[1]), match[1])
  }
})

Then(
  'cada paquete declara la licencia {string} y el acceso {string} en el registro {string}',
  function (this: Contexto, license: string, access: string, registry: string) {
    for (const manifest of this.manifests ?? []) {
      assert.equal(manifest.license, license)
      assert.equal(manifest.publishConfig?.access, access)
      assert.equal(manifest.publishConfig?.registry, registry)
    }
  },
)

Then('cada paquete lleva su LICENSE igual al de la raíz', function () {
  const rootLicense = read('LICENSE')
  for (const dir of PACKAGES) assert.equal(read(`${dir}/LICENSE`), rootLicense)
})
