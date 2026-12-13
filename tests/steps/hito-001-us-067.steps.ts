import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Given, Then } from '@cucumber/cucumber'

const path = 'docs/catalog/catalogo-subestados.md'
const tones = ['exito', 'informacion', 'advertencia', 'error']
let catalog = ''

function rows(): string[][] {
  return catalog
    .split('\n')
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
    .filter((cells) => cells.length === 5 && cells[0] !== 'id' && !/^-+$/.test(cells[0] ?? ''))
}

Given('el catálogo de sub-estados', () => {
  catalog = readFileSync(path, 'utf8')
})

Then('cada fila usa uno de los tonos exito, informacion, advertencia o error', () => {
  assert.ok(rows().length > 0, 'el catálogo no tiene filas')
  for (const [id, tone] of rows()) assert.ok(tones.includes(tone ?? ''), `${id} usa ${tone}`)
})

Then('el sub-estado {string} pertenece al tono {string}', (id: string, tone: string) => {
  assert.equal(rows().find((cells) => cells[0] === id)?.[1], tone)
})

Then('la línea de estado del catálogo concuerda con su registro de aprobación', () => {
  const state = catalog.match(/^estado: (propuesto|aprobado)/m)?.[1]
  assert.ok(state, 'falta la línea de estado')
  const section = catalog.split('## Registro de aprobación')[1] ?? ''
  const value = (field: string) => (section.match(new RegExp(`^\\| ${field} \\|(.*)\\|\\s*$`, 'm'))?.[1] ?? '').trim()
  assert.equal(value('Aprobado por') !== '' && value('Fecha') !== '', state === 'aprobado')
})

Then('cada fila trae icono, texto en español y texto en inglés', () => {
  assert.ok(rows().length > 0, 'el catálogo no tiene filas')
  for (const [id, , icon, es, en] of rows()) assert.ok(icon && es && en, `${id} incompleto`)
})
