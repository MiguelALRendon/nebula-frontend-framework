import { describe, expect, it } from 'vitest'
import { clamp } from '../src/utils/number'
import {
  buildMarks,
  decimalsOf,
  keyToValue,
  moveThumb,
  nearestThumb,
  normalizePair,
  positionToValue,
  precisionOf,
  resolveMax,
  snapToStep,
  toPercent,
} from '../src/utils/slider'

describe('decimalsOf y precisionOf', () => {
  it.each([
    [0, 0],
    [5, 0],
    [0.5, 1],
    [0.25, 2],
    [1e-7, 7],
    [1.5e-7, 8],
    [1e21, 0],
    [-0.125, 3],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
  ])('%s tiene %i decimales', (value, expected) => {
    expect(decimalsOf(value)).toBe(expected)
  })

  it('la precisión toma el mayor número de decimales entre el mínimo y el paso', () => {
    expect(precisionOf(0.5, 0.25)).toBe(2)
    expect(precisionOf(0.125, 1)).toBe(3)
    expect(precisionOf(0, 1)).toBe(0)
  })

  it('la precisión se limita a 20 decimales', () => {
    expect(precisionOf(0, 1e-30)).toBe(20)
  })
})

describe('clamp y resolveMax', () => {
  it('recorta por ambos lados y respeta los extremos', () => {
    expect(clamp(-1, 0, 10)).toBe(0)
    expect(clamp(11, 0, 10)).toBe(10)
    expect(clamp(0, 0, 10)).toBe(0)
    expect(clamp(10, 0, 10)).toBe(10)
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('un máximo menor o igual al mínimo se colapsa al mínimo', () => {
    expect(resolveMax(10, 5)).toBe(10)
    expect(resolveMax(10, 10)).toBe(10)
    expect(resolveMax(0, 100)).toBe(100)
  })
})

describe('snapToStep', () => {
  it.each([
    [3, 0, 10, 2, 4],
    [2.9, 0, 10, 2, 2],
    [-4, 0, 10, 2, 0],
    [99, 0, 10, 2, 10],
    [10, 0, 10, 4, 10],
    [0.3, 0, 1, 0.1, 0.3],
    [0.30000000000000004, 0, 1, 0.1, 0.3],
    [7, 1, 10, 3, 7],
    [8, 1, 10, 3, 7],
    [-1, -5, 5, 2.5, 0],
  ])('%s en [%s, %s] con paso %s da %s', (value, min, max, step, expected) => {
    expect(snapToStep(value, min, max, step)).toBe(expected)
  })

  it.each([0, -1, Number.NaN])('con paso %s no ajusta, solo recorta', (step) => {
    expect(snapToStep(3.7, 0, 10, step)).toBe(3.7)
    expect(snapToStep(30, 0, 10, step)).toBe(10)
    expect(snapToStep(-3, 0, 10, step)).toBe(0)
  })

  it('un valor no finito vuelve al mínimo', () => {
    expect(snapToStep(Number.NaN, 5, 10, 1)).toBe(5)
    expect(snapToStep(Number.POSITIVE_INFINITY, 5, 10, 1)).toBe(5)
  })

  it('con mínimo igual al máximo siempre da el mínimo', () => {
    expect(snapToStep(7, 4, 4, 1)).toBe(4)
    expect(snapToStep(7, 4, 2, 1)).toBe(4)
  })
})

describe('toPercent', () => {
  it.each([
    [25, 0, 100, 25],
    [0, 0, 100, 0],
    [100, 0, 100, 100],
    [-50, 0, 100, 0],
    [500, 0, 100, 100],
    [0, -50, 50, 50],
    [5, 5, 5, 0],
    [7, 10, 2, 0],
  ])('%s en [%s, %s] ocupa %s %%', (value, min, max, expected) => {
    expect(toPercent(value, min, max)).toBe(expected)
  })
})

describe('positionToValue', () => {
  const rect = { left: 100, width: 200 }

  it('con ancho cero no emite', () => {
    expect(positionToValue(150, { left: 100, width: 0 }, 0, 100, 1)).toBeNull()
  })

  it('con ancho negativo no emite', () => {
    expect(positionToValue(150, { left: 100, width: -5 }, 0, 100, 1)).toBeNull()
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY])('con la posición %s no emite', (clientX) => {
    expect(positionToValue(clientX, rect, 0, 100, 1)).toBeNull()
  })

  it('fuera del riel por la izquierda da el mínimo y por la derecha el máximo', () => {
    expect(positionToValue(-500, rect, 0, 100, 1)).toBe(0)
    expect(positionToValue(9999, rect, 0, 100, 1)).toBe(100)
  })

  it('de 0 a 50 % emite 50 y respeta el desplazamiento del riel', () => {
    expect(positionToValue(200, rect, 0, 100, 1)).toBe(50)
    expect(positionToValue(100, rect, 0, 100, 1)).toBe(0)
    expect(positionToValue(300, rect, 0, 100, 1)).toBe(100)
  })

  it('ajusta al paso', () => {
    expect(positionToValue(130, rect, 0, 100, 10)).toBe(20)
    expect(positionToValue(128, rect, 0, 100, 10)).toBe(10)
  })

  it('con un rango negativo calcula desde el mínimo', () => {
    expect(positionToValue(200, rect, -100, 100, 1)).toBe(0)
  })
})

describe('keyToValue', () => {
  it.each([
    ['ArrowRight', 0, 2],
    ['ArrowUp', 4, 6],
    ['ArrowLeft', 4, 2],
    ['ArrowDown', 6, 4],
    ['PageUp', 0, 10],
    ['PageDown', 10, 0],
    ['Home', 6, 0],
    ['End', 6, 10],
  ])('%s desde %s da %s con min 0, max 10 y paso 2', (key, current, expected) => {
    expect(keyToValue(key, current, 0, 10, 2)).toBe(expected)
  })

  it.each(['Tab', 'Enter', ' ', 'a', 'Escape', 'Shift'])('la tecla %s no hace nada', (key) => {
    expect(keyToValue(key, 5, 0, 10, 1)).toBeNull()
  })

  it('PageUp sube diez pasos y se recorta al máximo', () => {
    expect(keyToValue('PageUp', 0, 0, 100, 5)).toBe(50)
    expect(keyToValue('PageUp', 70, 0, 100, 5)).toBe(100)
    expect(keyToValue('PageDown', 30, 0, 100, 5)).toBe(0)
  })

  it('End da el máximo aunque no caiga en el paso', () => {
    expect(keyToValue('End', 0, 0, 10, 4)).toBe(10)
  })

  it('en los extremos las flechas no se salen', () => {
    expect(keyToValue('ArrowRight', 10, 0, 10, 2)).toBe(10)
    expect(keyToValue('ArrowLeft', 0, 0, 10, 2)).toBe(0)
  })

  it.each([0, -3])('con paso %s las flechas mueven una unidad', (step) => {
    expect(keyToValue('ArrowRight', 5, 0, 10, step)).toBe(6)
    expect(keyToValue('ArrowLeft', 5, 0, 10, step)).toBe(4)
    expect(keyToValue('PageUp', 5, 0, 100, step)).toBe(15)
  })

  it('un valor actual no finito parte del mínimo', () => {
    expect(keyToValue('ArrowRight', Number.NaN, 3, 10, 1)).toBe(4)
  })

  it('con decimales suma sin arrastrar error de coma flotante', () => {
    expect(keyToValue('ArrowRight', 0.2, 0, 1, 0.1)).toBe(0.3)
  })

  it('con el mínimo igual al máximo siempre queda en el mínimo', () => {
    expect(keyToValue('ArrowRight', 5, 5, 5, 1)).toBe(5)
    expect(keyToValue('End', 5, 5, 5, 1)).toBe(5)
  })
})

describe('buildMarks', () => {
  it.each([undefined, false])('con marks %s no hay marcas', (marks) => {
    expect(buildMarks(marks, 0, 10, 1)).toEqual([])
  })

  it('true dibuja una marca por paso, extremos incluidos', () => {
    expect(buildMarks(true, 0, 10, 2).map((mark) => mark.value)).toEqual([0, 2, 4, 6, 8, 10])
  })

  it('true con paso decimal no arrastra error de coma flotante', () => {
    expect(buildMarks(true, 0, 0.5, 0.1).map((mark) => mark.value)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5])
  })

  it('true con un máximo que no cae en el paso no inventa una marca extra', () => {
    expect(buildMarks(true, 0, 9, 4).map((mark) => mark.value)).toEqual([0, 4, 8])
  })

  it.each([0, -1])('true con paso %s no dibuja marcas', (step) => {
    expect(buildMarks(true, 0, 10, step)).toEqual([])
  })

  it('true con el mínimo igual al máximo no dibuja marcas', () => {
    expect(buildMarks(true, 5, 5, 1)).toEqual([])
  })

  it('true con más de 100 pasos no dibuja marcas y con exactamente 100 sí', () => {
    expect(buildMarks(true, 0, 101, 1)).toEqual([])
    expect(buildMarks(true, 0, 100, 1)).toHaveLength(101)
  })

  it('una lista conserva sus etiquetas y descarta valores fuera de rango o no numéricos', () => {
    const marks = [{ value: -1 }, { value: 0, label: 'Inicio' }, { value: 50 }, { value: 100, label: 'Fin' }, { value: 101 }, { value: Number.NaN }]
    expect(buildMarks(marks, 0, 100, 1)).toEqual([{ value: 0, label: 'Inicio' }, { value: 50 }, { value: 100, label: 'Fin' }])
  })
})

describe('normalizePair', () => {
  it('sin modelo abarca todo el rango', () => {
    expect(normalizePair(undefined, 0, 100, 0)).toEqual([0, 100])
  })

  it('ordena un par invertido', () => {
    expect(normalizePair([80, 20], 0, 100, 0)).toEqual([20, 80])
  })

  it('recorta valores fuera del rango', () => {
    expect(normalizePair([-10, 500], 0, 100, 0)).toEqual([0, 100])
  })

  it('un valor no numérico cae al extremo que le toca', () => {
    expect(normalizePair([Number.NaN, 50], 0, 100, 0)).toEqual([0, 50])
    expect(normalizePair([50, Number.NaN], 0, 100, 0)).toEqual([50, 100])
  })

  it('un par más cercano que la separación mínima abre el máximo', () => {
    expect(normalizePair([40, 42], 0, 100, 10)).toEqual([40, 50])
  })

  it('una separación mayor que lo que queda llega hasta el tope', () => {
    expect(normalizePair([95, 96], 0, 100, 20)).toEqual([95, 100])
  })

  it('una separación negativa se trata como cero', () => {
    expect(normalizePair([40, 40], 0, 100, -5)).toEqual([40, 40])
  })

  it('una separación exacta se conserva', () => {
    expect(normalizePair([40, 50], 0, 100, 10)).toEqual([40, 50])
  })
})

describe('moveThumb', () => {
  it('la perilla mínima por encima de la máxima queda en máximo menos la separación', () => {
    expect(moveThumb([20, 80], 'lo', 95, 0, 100, 10)).toEqual([70, 80])
  })

  it('la perilla máxima por debajo de la mínima queda en mínimo más la separación', () => {
    expect(moveThumb([20, 80], 'hi', 5, 0, 100, 10)).toEqual([20, 30])
  })

  it('arrastrar la máxima a 10 con 20-80 y separación 5 la deja en 25', () => {
    expect(moveThumb([20, 80], 'hi', 10, 0, 100, 5)[1]).toBe(25)
  })

  it('cada perilla respeta los extremos del rango', () => {
    expect(moveThumb([20, 80], 'lo', -50, 0, 100, 0)).toEqual([0, 80])
    expect(moveThumb([20, 80], 'hi', 500, 0, 100, 0)).toEqual([20, 100])
  })

  it('un movimiento válido solo cambia la perilla elegida', () => {
    expect(moveThumb([20, 80], 'lo', 30, 0, 100, 0)).toEqual([30, 80])
    expect(moveThumb([20, 80], 'hi', 70, 0, 100, 0)).toEqual([20, 70])
  })

  it('con separación negativa las perillas pueden tocarse pero no cruzarse', () => {
    expect(moveThumb([20, 80], 'lo', 95, 0, 100, -10)).toEqual([80, 80])
  })

  it('una separación mayor que el rango deja la mínima en el mínimo', () => {
    expect(moveThumb([0, 100], 'lo', 50, 0, 100, 500)).toEqual([0, 100])
  })

  it('una separación mayor que el rango deja la máxima en el tope', () => {
    expect(moveThumb([0, 100], 'hi', 50, 0, 100, 500)).toEqual([0, 100])
  })
})

describe('nearestThumb', () => {
  it('elige la perilla más cercana', () => {
    expect(nearestThumb(30, [20, 80])).toBe('lo')
    expect(nearestThumb(70, [20, 80])).toBe('hi')
  })

  it('en el punto medio elige la máxima', () => {
    expect(nearestThumb(50, [20, 80])).toBe('hi')
  })

  it('con perillas juntas, por debajo elige la mínima y por encima la máxima', () => {
    expect(nearestThumb(10, [40, 40])).toBe('lo')
    expect(nearestThumb(60, [40, 40])).toBe('hi')
  })

  it('con perillas juntas y el valor justo encima elige la máxima', () => {
    expect(nearestThumb(40, [40, 40])).toBe('hi')
  })
})
