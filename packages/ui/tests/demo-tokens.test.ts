import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(__dirname, '../../../apps/demo/src')
const tokens = readFileSync(resolve(__dirname, '../../tokens/css/tokens.css'), 'utf8')
const sheets = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(vue|css)$/.test(file))
  .map((file) => [file, readFileSync(resolve(root, file), 'utf8')] as const)
const literals = (pattern: RegExp): string[] => sheets.flatMap(([file, text]) => [...text.matchAll(pattern)].map((match) => `${file}: ${match[0]}`))

describe('la demo usa tokens', () => {
  it('no escribe pesos a mano', () => {
    expect(sheets.length).toBeGreaterThan(10)
    expect(literals(/font-weight: *\d+/g)).toEqual([])
  })

  it('no escribe duraciones de 360, 380 ni 400 ms', () => {
    expect(literals(/\b(?:360|380|400)ms\b/g)).toEqual([])
  })

  it.each([
    ['--fw-demi', '580'],
    ['--fw-strong', '600'],
    ['--fw-heavy', '700'],
    ['--dur-spring', '360ms'],
    ['--dur-lift', '380ms'],
    ['--dur-settle', '400ms'],
  ])('%s conserva el valor %s', (name, value) => {
    expect(tokens).toContain(`${name}: ${value};`)
  })
})
