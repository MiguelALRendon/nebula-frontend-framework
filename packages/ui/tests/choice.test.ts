import { describe, expect, it } from 'vitest'
import { allState, radioTarget, resolveTabStop, toggleAll, toggleValue, type NebulaCheckboxOption, type RadioEntry } from '../src/utils/choice'

describe('radioTarget', () => {
  it.each([
    ['ArrowDown', 3, 0],
    ['ArrowRight', 3, 0],
    ['ArrowUp', 3, 0],
    ['ArrowLeft', 3, 0],
    ['Home', 3, 0],
    ['End', 3, 0],
  ])('con la lista vacía %s no mueve', (key, _count, current) => {
    expect(radioTarget(key, 0, current)).toBe(-1)
  })

  it.each(['Tab', 'Enter', ' ', 'a', 'PageDown'])('la tecla %s no mueve la selección', (key) => {
    expect(radioTarget(key, 3, 1)).toBe(-1)
  })

  it.each([
    ['ArrowDown', 0, 1],
    ['ArrowRight', 1, 2],
    ['ArrowDown', 2, 0],
    ['ArrowUp', 1, 0],
    ['ArrowLeft', 2, 1],
    ['ArrowUp', 0, 2],
  ])('%s desde %i va a %i con envoltura', (key, current, expected) => {
    expect(radioTarget(key, 3, current)).toBe(expected)
  })

  it('sin radio activo ArrowDown entra por el primero y ArrowUp por el último', () => {
    expect(radioTarget('ArrowDown', 4, -1)).toBe(0)
    expect(radioTarget('ArrowRight', 4, -1)).toBe(0)
    expect(radioTarget('ArrowUp', 4, -1)).toBe(3)
    expect(radioTarget('ArrowLeft', 4, -1)).toBe(3)
  })

  it('Home y End van a los extremos desde cualquier posición', () => {
    expect(radioTarget('Home', 5, 3)).toBe(0)
    expect(radioTarget('End', 5, 1)).toBe(4)
  })

  it('con un solo radio las flechas se quedan en él', () => {
    expect(radioTarget('ArrowDown', 1, 0)).toBe(0)
    expect(radioTarget('ArrowUp', 1, 0)).toBe(0)
  })
})

describe('resolveTabStop', () => {
  const entry = (value: string | number, disabled = false): RadioEntry => ({ value, disabled })

  it('sin radios no hay parada de tabulación', () => {
    expect(resolveTabStop([], 'a')).toBeUndefined()
  })

  it('con todos deshabilitados no hay parada', () => {
    expect(resolveTabStop([entry('a', true), entry('b', true)], 'a')).toBeUndefined()
  })

  it('un valor elegido pero deshabilitado cede la parada al primero habilitado', () => {
    expect(resolveTabStop([entry('a', true), entry('b'), entry('c')], 'a')).toBe('b')
  })

  it('sin valor elegido la parada es el primero habilitado', () => {
    expect(resolveTabStop([entry('a', true), entry('b'), entry('c')], undefined)).toBe('b')
  })

  it('un valor que no existe en el grupo deja la parada en el primero habilitado', () => {
    expect(resolveTabStop([entry('a'), entry('b')], 'zzz')).toBe('a')
  })

  it('distingue el 0 numérico de la ausencia de valor', () => {
    expect(resolveTabStop([entry(1), entry(0)], 0)).toBe(0)
  })

  it('el valor elegido habilitado lleva la parada', () => {
    expect(resolveTabStop([entry('a'), entry('b')], 'b')).toBe('b')
  })
})

describe('toggleValue', () => {
  it('agregar un valor ya presente no lo duplica', () => {
    expect(toggleValue(['a', 'b'], 'a', true)).toEqual(['b', 'a'])
  })

  it('quitar un valor ausente deja el modelo igual', () => {
    expect(toggleValue(['a'], 'z', false)).toEqual(['a'])
  })

  it('no confunde 1 con "1"', () => {
    expect(toggleValue(['1'], 1, false)).toEqual(['1'])
  })

  it('no muta el arreglo original', () => {
    const model = ['a']
    toggleValue(model, 'b', true)
    expect(model).toEqual(['a'])
  })

  it('agrega al final y quita sin tocar el resto', () => {
    expect(toggleValue(['a'], 'b', true)).toEqual(['a', 'b'])
    expect(toggleValue(['a', 'b', 'c'], 'b', false)).toEqual(['a', 'c'])
  })
})

describe('allState y toggleAll', () => {
  const options: NebulaCheckboxOption[] = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B', disabled: true },
    { value: 'c', label: 'C' },
  ]

  it('sin opciones no hay habilitadas ni marcada general', () => {
    expect(allState([], [], false)).toEqual({ enabled: [], checked: false, mixed: false, count: 0 })
  })

  it('con todas deshabilitadas la general ni se marca ni se mezcla', () => {
    const state = allState([], [{ value: 'a', label: 'A', disabled: true }], false)
    expect(state).toEqual({ enabled: [], checked: false, mixed: false, count: 0 })
    expect(toggleAll([], state, true)).toEqual([])
  })

  it('con el grupo deshabilitado no hay opciones habilitadas aunque haya marcadas', () => {
    expect(allState(['a'], options, true)).toEqual({ enabled: [], checked: false, mixed: true, count: 1 })
  })

  it('valores del modelo que no existen en las opciones no cuentan', () => {
    expect(allState(['zzz'], options, false)).toMatchObject({ checked: false, mixed: false, count: 0 })
  })

  it('una opción repetida cuenta una sola vez', () => {
    const duplicated: NebulaCheckboxOption[] = [
      { value: 'a', label: 'A' },
      { value: 'a', label: 'A2' },
    ]
    expect(allState(['a'], duplicated, false)).toEqual({ enabled: ['a'], checked: true, mixed: false, count: 1 })
  })

  it('marcar solo una habilitada deja la general mezclada', () => {
    expect(allState(['a'], options, false)).toEqual({ enabled: ['a', 'c'], checked: false, mixed: true, count: 1 })
  })

  it('marcar solo la deshabilitada deja la general mezclada', () => {
    expect(allState(['b'], options, false)).toEqual({ enabled: ['a', 'c'], checked: false, mixed: true, count: 1 })
  })

  it('marcar todas las habilitadas marca la general aunque la deshabilitada no lo esté', () => {
    expect(allState(['a', 'c'], options, false)).toEqual({ enabled: ['a', 'c'], checked: true, mixed: false, count: 2 })
  })

  it('seleccionar todos conserva las deshabilitadas ya marcadas y no repite', () => {
    const state = allState(['b', 'a'], options, false)
    expect(toggleAll(['b', 'a'], state, true)).toEqual(['b', 'a', 'c'])
  })

  it('limpiar quita solo las habilitadas y conserva una deshabilitada marcada y valores ajenos', () => {
    const state = allState(['b', 'a', 'c', 'ajeno'], options, false)
    expect(toggleAll(['b', 'a', 'c', 'ajeno'], state, false)).toEqual(['b', 'ajeno'])
  })

  it('el estado lleno es marcado y no mezclado', () => {
    const state = allState(['a', 'b', 'c'], options, false)
    expect(state.checked).toBe(true)
    expect(state.mixed).toBe(false)
    expect(state.count).toBe(3)
  })
})
