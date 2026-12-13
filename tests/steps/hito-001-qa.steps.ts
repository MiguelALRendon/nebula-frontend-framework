import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { Then } from '@cucumber/cucumber'
import * as lucide from '@lucide/vue'
import { pascalCase } from '../../packages/ui/tests/support/status-catalog'

const root = resolve(__dirname, '../..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

const checklistPath = 'docs/catalog/checklist-validacion-componentes.md'
const catalogPath = 'docs/catalog/catalogo-subestados.md'
const templatePath = 'docs/catalog/registro-validacion/_plantilla.md'
const conceptPath = 'docs/concepts/gobierno-de-diseno-por-adr.md'
const procedurePath = 'docs/to-skills/proponer-cambio-de-diseno-con-adr.md'
const adrPath = 'docs/adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md'
const indexPath = 'docs/adr/README.md'

const cells = (line: string) =>
  line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
const rowStarting = (text: string, first: string) => text.split('\n').find((line) => cells(line)[0] === first) ?? ''

function assertSigned(path: string) {
  const text = read(path)
  const state = text.match(/^(?:estado|status): (\S+)/m)?.[1] ?? ''
  const section = text.split('## Registro de aprobación')[1] ?? ''
  const value = (field: string) => cells(rowStarting(section, field))[1] ?? ''
  const approved = state === 'aprobado' || state === 'accepted'
  assert.equal(value('Estado').startsWith('aprobado'), approved)
  assert.equal(value('Aprobado por') !== '', approved)
  assert.equal(/^\d{4}-\d{2}-\d{2}$/.test(value('Fecha')), approved)
}

function catalogRows() {
  return read(catalogPath)
    .split('\n')
    .map(cells)
    .filter((row) => row.length === 5 && row[0] !== 'id' && !/^-+$/.test(row[0] ?? ''))
}

const adrAccepted = () => /^status: accepted$/m.test(read(adrPath))

const checks: Record<string, () => void> = {
  'firma del checklist': () => assertSigned(checklistPath),
  'firma del catálogo': () => assertSigned(catalogPath),
  'columnas de cada criterio': () => {
    const rows = read(checklistPath)
      .split('\n')
      .filter((line) => /^\| CL-\d{2} \|/.test(line))
    assert.equal(rows.length, 25)
    assert.equal(new Set(rows.map((line) => cells(line)[0])).size, 25)
    for (const row of rows) assert.ok(cells(row).length === 5 && cells(row).every(Boolean), row)
  },
  'umbrales de visibilidad': () => {
    const pagination = rowStarting(read(checklistPath), 'CL-19')
    assert.match(
      pagination,
      /menos de 5 filas totales se ocultan los controles de página y el selector de tamaño y se mantiene el texto de total; con 5 o más se muestran/,
    )
    const badge = rowStarting(read(checklistPath), 'CL-20')
    assert.match(badge, /Con 0 no se pinta la burbuja/)
    assert.match(badge, /etiqueta accesible con «0»; de 1 a 99 muestra el número; sobre 99 muestra «99\+»/)
  },
  'exigencia sin excepciones': () => {
    assert.match(read(checklistPath), /incumple un solo criterio CL no se acepta; no hay excepciones por caso ni por prioridad/)
    assert.match(read(checklistPath), /Cambiar un criterio de este checklist exige un ADR aprobado/)
    assert.match(read(checklistPath), /registro-validacion\/<componente>\.md` a partir de la/)
    assert.match(read(checklistPath), /HITO-001 cerrado y checklist aprobado/)
  },
  'plantilla de registro': () => {
    const template = read(templatePath)
    for (const field of ['Componente', 'Hito', 'Fecha', 'Veredicto']) assert.ok(rowStarting(template, field), field)
    for (let n = 1; n <= 25; n += 1) assert.ok(rowStarting(template, `CL-${String(n).padStart(2, '0')}`))
    assert.match(template, /cumple, no cumple o no aplica \(con motivo\)\. La evidencia es un comando o una captura/)
  },
  'composición del catálogo': () => {
    const rows = catalogRows()
    assert.equal(new Set(rows.map((row) => row[0])).size, rows.length)
    const count = (tone: string) => rows.filter((row) => row[1] === tone).length
    assert.deepEqual([count('informacion'), count('exito'), count('advertencia'), count('error')], [11, 8, 6, 7])
    assert.equal(rows.length, 32)
  },
  'iconos instalados': () => {
    const glyphs = lucide as unknown as Record<string, unknown>
    const rows = catalogRows()
    assert.equal(rows.length, 32)
    for (const row of rows) {
      assert.equal(typeof glyphs[pascalCase(row[2] ?? '')], 'function', row[2])
    }
  },
  'reglas de uso del catálogo': () => {
    const catalog = read(catalogPath)
    for (const [tone, token] of [
      ['informacion', 'info'],
      ['exito', 'success'],
      ['advertencia', 'warning'],
      ['error', 'error'],
    ]) {
      assert.equal(cells(rowStarting(catalog, tone ?? ''))[1], `\`${token}\``)
    }
    assert.match(catalog, /no existe tono neutro ni color nuevo/)
    assert.match(catalog, /Icono y texto son obligatorios además del color/)
    assert.match(catalog, /solo con aprobación de Gestión de proyecto/)
    assert.match(catalog, /la librería no conoce modelos de negocio/)
  },
  'procedimiento de ADR': () => {
    const procedure = read(procedurePath)
    assert.match(procedure, /plantilla de ADR\]\(\.\.\/adr\/0000-template\.md\) con `status: proposed`/)
    assert.match(procedure, /Solo Gestión de proyecto autoriza/)
    assert.match(procedure, /Solo tras la aprobación, enmienda `DESIGN\.md` y anota la fila en «Historial de enmiendas»/)
    assert.match(procedure, /la implementación no modifica `DESIGN\.md`/)
    assert.match(procedure, /no abras un ADR/)
    assert.match(read(conceptPath), /se acepta con su registro `docs\/catalog\/registro-validacion\/<componente>\.md` y sin ADR propio/)
  },
  'estado del ADR 0019': () => {
    const status = read(adrPath).match(/^status: (proposed|accepted)$/m)?.[1]
    const deciders = read(adrPath).match(/^deciders: \[(.*)\]$/m)?.[1]
    assert.ok(status)
    assert.notEqual(deciders, undefined)
    assert.equal(Boolean(deciders), status === 'accepted')
    assert.ok(rowStarting(read(indexPath), '[0019](0019-cuatro-tonos-y-objetivo-tactil-24px.md)').includes(`| ${status} |`))
  },
  'enmiendas del ADR 0019': () => {
    const design = read('DESIGN.md')
    if (!adrAccepted()) {
      assert.doesNotMatch(design, /0019/)
      assert.match(design, /cinco tonos/)
      return
    }
    assert.match(design, /cuatro tonos \(éxito, información, advertencia, error\)/)
    assert.match(design, /al menos 24×24 px CSS/)
    assert.doesNotMatch(design, /mínimo de 44 px/)
    assert.match(design.split('## Historial de enmiendas')[1] ?? '', /\| 0019 \|/)
    assert.match(read('docs/constitution.md'), /cuatro tonos/)
    assert.match(read('docs/adr/0006-estados-de-negocio-sobre-cinco-tonos.md'), /^status: superseded-by 0019$/m)
    assert.match(read(indexPath), /\[0006\].*superseded-by 0019/)
    for (const id of ['0004', '0010']) {
      const row =
        read(indexPath)
          .split('\n')
          .find((line) => line.startsWith(`| [${id}]`)) ?? ''
      assert.match(row, /44 px reemplazado por 0019/)
    }
    assert.match(read('docs/adr/0004-modo-de-densidad-compacto.md'), /44 px/)
    assert.match(read('docs/adr/0010-accesibilidad-wcag-22-aa.md'), /44 px/)
    assert.match(read('DEMO-NOTES.md'), /Resuelta por el ADR 0019/)
  },
  'enlaces de la documentación': () => {
    const architecture = read('docs/ARCHITECTURE.md')
    for (const path of [checklistPath, templatePath, catalogPath, conceptPath, procedurePath, adrPath]) {
      assert.ok(architecture.includes(`](${path.replace('docs/', '')})`), path)
    }
    for (const path of ['docs/ARCHITECTURE.md', checklistPath, catalogPath, templatePath, conceptPath, procedurePath, adrPath, indexPath]) {
      for (const [, link] of read(path).matchAll(/\]\(([^)#]*\.md)\)/g)) {
        assert.ok(existsSync(resolve(root, dirname(path), link ?? '')), `${path} -> ${link}`)
      }
    }
  },
  'herramientas del pipeline': () => {
    assert.match(read('cucumber.js'), /tsx\/cjs/)
    assert.ok(JSON.parse(read('bossdream.json')).style.vendorExempt.includes('packages/*/coverage/*'))
  },
}

Then('se cumple la comprobación {string}', (name: string) => {
  const check = checks[name]
  assert.ok(check, `comprobación desconocida: ${name}`)
  check()
})
