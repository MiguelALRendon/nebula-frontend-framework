import { describe, expect, it } from 'vitest'
import { gridMove, posOf } from '../src/utils/gridNav'

const bounds = { minRow: 0, maxRow: 5, maxCol: 2, page: 3 }

describe('posOf', () => {
  it('lee la posición de data-cell', () => {
    const element = document.createElement('div')
    element.dataset.cell = '4-1'
    expect(posOf(element)).toEqual({ row: 4, col: 1 })
  })
  it('devuelve null sin data-cell o con valores no enteros', () => {
    const element = document.createElement('div')
    expect(posOf(element)).toBeNull()
    element.dataset.cell = 'a-b'
    expect(posOf(element)).toBeNull()
  })
})

describe('gridMove', () => {
  it('limita el movimiento a los bordes', () => {
    expect(gridMove({ row: 0, col: 0 }, 'ArrowUp', false, bounds)).toEqual({ row: 0, col: 0 })
    expect(gridMove({ row: 5, col: 2 }, 'ArrowDown', false, bounds)).toEqual({ row: 5, col: 2 })
    expect(gridMove({ row: 1, col: 0 }, 'PageDown', false, bounds)).toEqual({ row: 4, col: 0 })
  })
  it('con límites invertidos no se sale', () => {
    expect(gridMove({ row: 3, col: 0 }, 'ArrowDown', false, { ...bounds, minRow: 2, maxRow: 1 })).toEqual({ row: 2, col: 0 })
  })
  it('Ctrl+Inicio y Ctrl+Fin saltan a las esquinas y otras teclas no mueven', () => {
    expect(gridMove({ row: 3, col: 1 }, 'Home', true, bounds)).toEqual({ row: 0, col: 0 })
    expect(gridMove({ row: 3, col: 1 }, 'End', true, bounds)).toEqual({ row: 5, col: 2 })
    expect(gridMove({ row: 3, col: 1 }, 'a', false, bounds)).toBeNull()
  })
})
