import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { numericViolations, topLevelRules } from './support/css-rules'

const baseCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../tokens/css/base.css'), 'utf8')
const both = ['font-variant-numeric', 'text-align']

describe('clase .n-num', () => {
  it.each([
    ['una hoja sin la clase', '.mono { text-align: right; font-variant-numeric: tabular-nums; }'],
    ['la regla comentada', '/* .n-num { font-variant-numeric: tabular-nums; text-align: right; } */'],
    ['la regla encerrada en una consulta de medios', '@media print { .n-num { font-variant-numeric: tabular-nums; text-align: right; } }'],
    ['una clase de nombre parecido', '.n-number { font-variant-numeric: tabular-nums; text-align: right; }'],
  ])('la auditoría rechaza %s', (_, css) => {
    expect(numericViolations(css)).toEqual(both)
  })

  it.each([
    ['text-align', 'left'],
    ['text-align', 'end'],
    ['font-variant-numeric', 'normal'],
    ['font-variant-numeric', 'proportional-nums'],
  ])('la auditoría rechaza que una regla posterior cambie %s a %s', (name, value) => {
    expect(numericViolations(`${baseCss}\n.n-num { ${name}: ${value}; }`)).toEqual([name])
  })

  it('ninguna otra regla de la hoja base redefine la clase', () => {
    const owners = topLevelRules(baseCss).filter((rule) => rule.selectors.some((selector) => selector.includes('.n-num')))
    expect(owners.map((rule) => [rule.selectors, Object.fromEntries(rule.declarations)])).toEqual([
      [['.n-num'], { 'font-variant-numeric': 'tabular-nums', 'text-align': 'right' }],
    ])
  })

  it('la hoja base publica cifras tabulares alineadas a la derecha', () => {
    expect(numericViolations(baseCss)).toEqual([])
  })
})
