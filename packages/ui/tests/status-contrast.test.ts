import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contrastRatio, contrastViolations, over, parseColor, SURFACES, THEMES, themeTokens, toneContrast } from './support/contrast'
import { parseBlocks } from './support/density-css'
import { TONES } from './support/status-catalog'

const tokensCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../tokens/css/tokens.css'), 'utf8')
const sabotage = (theme: string, declaration: string) => `${tokensCss}\n[data-theme='${theme}'] { ${declaration}; }`

describe('cálculo de contraste', () => {
  it.each(['red', 'rgb(0 0 0)', '#fff', 'hsl(0, 0%, 0%)'])('el formato no reconocido %s falla en lugar de aprobar', (value) => {
    expect(() => parseColor(value)).toThrow('color no reconocido')
  })

  it('una variable sin declarar falla en lugar de aprobar', () => {
    expect(() => parseColor('hsl(var(--nada) 10% 10%)')).toThrow('--nada')
  })

  it.each([
    ['#000000', '#ffffff', 21],
    ['#767676', '#ffffff', 4.54],
    ['#ffffff', '#ffffff', 1],
    ['hsl(0 100% 50%)', '#ffffff', 4],
    ['hsl(120 100% 50%)', '#000000', 15.3],
  ])('el contraste conocido de %s sobre %s es %s', (first, second, expected) => {
    expect(contrastRatio(parseColor(first), parseColor(second))).toBeCloseTo(expected, 1)
  })

  it('un fondo translúcido se compone sobre la superficie', () => {
    expect(over(parseColor('hsl(0 0% 0% / 0.5)'), parseColor('#ffffff')).rgb).toEqual([0.5, 0.5, 0.5])
  })
})

describe('contraste de los cuatro tonos en claro y oscuro', () => {
  it.each([
    ['light', '--warning-ic: hsl(36 85% 60%)', 'warning ic'],
    ['dark', '--error-fg: hsl(6 45% 40%)', 'error fg'],
  ])('la auditoría rechaza en %s la declaración %s', (theme, declaration, pair) => {
    expect(contrastViolations(sabotage(theme, declaration))).toEqual(SURFACES.map((under) => `${theme} ${pair} ${under}`))
  })

  it.each(TONES)('el tema oscuro redefine los colores de %s en lugar de heredar los claros', (tone) => {
    const dark = new Map(
      parseBlocks(tokensCss)
        .filter((block) => block.selectors.includes("[data-theme='dark']"))
        .flatMap((block) => block.declarations),
    )
    for (const suffix of ['bg', 'fg', 'ic']) {
      expect(dark.get(`--${tone}-${suffix}`)).toBeDefined()
      expect(dark.get(`--${tone}-${suffix}`)).not.toBe(themeTokens(tokensCss, 'light').get(`--${tone}-${suffix}`))
    }
  })

  it('la librería no añade familias de color de estado fuera de los cuatro tonos', () => {
    const names = parseBlocks(tokensCss)
      .flatMap((block) => block.declarations)
      .map(([name]) => name)
    const families = names.filter((name) => name.endsWith('-ic')).map((name) => name.slice(2, -3))
    expect([...new Set(families)].sort()).toEqual([...TONES].sort())
  })

  it('todo texto llega a 4.5:1 y todo icono a 3:1 sobre cada superficie', () => {
    expect(toneContrast(tokensCss)).toHaveLength(THEMES.length * TONES.length * SURFACES.length * 2)
    expect(contrastViolations(tokensCss)).toEqual([])
  })
})
