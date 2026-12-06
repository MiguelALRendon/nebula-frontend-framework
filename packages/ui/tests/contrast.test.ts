import { describe, expect, it } from 'vitest'
import {
  compositeOver,
  contrastRatio,
  meetsContrast,
  parseRgb,
  relativeLuminance,
  requiredRatio,
  worstContrast,
  type Rgb,
} from '../src/utils/quality/contrast'

const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]
const GRAY_767676: Rgb = [118, 118, 118]

describe('meetsContrast', () => {
  it('rechaza 4.49 para texto', () => {
    expect(meetsContrast(4.49, 'texto')).toBe(false)
  })

  it('acepta exactamente 4.5 para texto', () => {
    expect(meetsContrast(4.5, 'texto')).toBe(true)
  })

  it('rechaza 4.0 para texto aunque pase como control', () => {
    expect(meetsContrast(4.0, 'texto')).toBe(false)
    expect(meetsContrast(4.0, 'icono')).toBe(true)
  })

  it('rechaza 2.99 para controles e iconos y anillo de foco', () => {
    expect(meetsContrast(2.99, 'icono')).toBe(false)
    expect(meetsContrast(2.99, 'foco')).toBe(false)
  })

  it('acepta exactamente 3.0 para iconos y anillo de foco', () => {
    expect(meetsContrast(3, 'icono')).toBe(true)
    expect(meetsContrast(3, 'foco')).toBe(true)
  })
})

describe('requiredRatio', () => {
  it('pide 4.5 al texto y 3 a icono y foco', () => {
    expect(requiredRatio('texto')).toBe(4.5)
    expect(requiredRatio('icono')).toBe(3)
    expect(requiredRatio('foco')).toBe(3)
  })
})

describe('contrastRatio', () => {
  it('blanco contra negro vale 21', () => {
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(21, 10)
  })

  it('es simetrico', () => {
    expect(contrastRatio(BLACK, WHITE)).toBe(contrastRatio(WHITE, BLACK))
  })

  it('un color contra si mismo vale 1', () => {
    expect(contrastRatio(GRAY_767676, GRAY_767676)).toBe(1)
  })

  it('gris 767676 sobre blanco queda justo sobre 4.5', () => {
    const ratio = contrastRatio(GRAY_767676, WHITE)
    expect(ratio).toBeGreaterThanOrEqual(4.5)
    expect(ratio).toBeLessThan(4.6)
  })

  it('gris 777777 sobre blanco queda bajo 4.5', () => {
    expect(contrastRatio([119, 119, 119], WHITE)).toBeLessThan(4.5)
  })
})

describe('relativeLuminance', () => {
  it('negro 0 y blanco 1', () => {
    expect(relativeLuminance(BLACK)).toBe(0)
    expect(relativeLuminance(WHITE)).toBeCloseTo(1, 10)
  })

  it('pondera verde mas que rojo y rojo mas que azul', () => {
    const [red, green, blue] = [relativeLuminance([255, 0, 0]), relativeLuminance([0, 255, 0]), relativeLuminance([0, 0, 255])]
    expect(green).toBeCloseTo(0.7152, 4)
    expect(red).toBeCloseTo(0.2126, 4)
    expect(blue).toBeCloseTo(0.0722, 4)
  })

  it('usa la rama lineal bajo el umbral de 0.04045', () => {
    expect(relativeLuminance([10, 10, 10])).toBeCloseTo(10 / 255 / 12.92, 6)
  })

  it('usa la curva gamma sobre el umbral', () => {
    expect(relativeLuminance([128, 128, 128])).toBeCloseTo(0.2158, 3)
  })
})

describe('parseRgb', () => {
  it('lee rgb con comas', () => {
    expect(parseRgb('rgb(20, 32, 27)')).toEqual({ r: 20, g: 32, b: 27, a: 1 })
  })

  it('lee rgba con alfa decimal', () => {
    expect(parseRgb('rgba(1, 2, 3, 0.5)')).toEqual({ r: 1, g: 2, b: 3, a: 0.5 })
  })

  it('lee la sintaxis moderna con espacios y barra', () => {
    expect(parseRgb(' rgb(1 2 3 / 0.25) ')).toEqual({ r: 1, g: 2, b: 3, a: 0.25 })
  })

  it('lee alfa en porcentaje', () => {
    expect(parseRgb('rgb(1 2 3 / 40%)')).toEqual({ r: 1, g: 2, b: 3, a: 0.4 })
  })

  it('rechaza formatos que no son rgb', () => {
    expect(parseRgb('#fff')).toBeNull()
    expect(parseRgb('color(srgb 1 1 1)')).toBeNull()
    expect(parseRgb('')).toBeNull()
  })

  it('rechaza canales o alfa fuera de rango', () => {
    expect(parseRgb('rgb(256, 0, 0)')).toBeNull()
    expect(parseRgb('rgba(0, 0, 0, 1.5)')).toBeNull()
  })

  it('rechaza texto antes o despues de la funcion', () => {
    expect(parseRgb('x rgb(1, 2, 3)')).toBeNull()
    expect(parseRgb('rgb(1, 2, 3) x')).toBeNull()
  })
})

describe('compositeOver', () => {
  it('alfa 1 devuelve el primer plano', () => {
    expect(compositeOver({ r: 10, g: 20, b: 30, a: 1 }, WHITE)).toEqual([10, 20, 30])
  })

  it('alfa 0 devuelve el fondo', () => {
    expect(compositeOver({ r: 10, g: 20, b: 30, a: 0 }, [100, 110, 120])).toEqual([100, 110, 120])
  })

  it('alfa 0.5 mezcla por canal', () => {
    expect(compositeOver({ r: 0, g: 100, b: 200, a: 0.5 }, [100, 100, 100])).toEqual([50, 100, 150])
  })
})

describe('worstContrast', () => {
  const black = { r: 0, g: 0, b: 0, a: 1 }

  it('sin pixeles de fondo falla', () => {
    expect(() => worstContrast(black, [])).toThrow('No hay pixeles')
  })

  it('mide cientos de miles de colores de fondo sin desbordar la pila', () => {
    const many = Array.from({ length: 300000 }, () => [255, 255, 255] as const)
    expect(worstContrast(black, many)).toBeCloseTo(21, 5)
  })

  it('devuelve el peor pixel y no el primero', () => {
    const worst = worstContrast(black, [WHITE, [90, 90, 90], WHITE])
    expect(worst).toBeCloseTo(contrastRatio(BLACK, [90, 90, 90]), 10)
    expect(worst).toBeLessThan(contrastRatio(BLACK, WHITE))
  })

  it('compone el primer plano translucido sobre cada fondo', () => {
    const faint = { r: 0, g: 0, b: 0, a: 0.5 }
    expect(worstContrast(faint, [WHITE])).toBeCloseTo(contrastRatio([127.5, 127.5, 127.5], WHITE), 10)
  })
})
