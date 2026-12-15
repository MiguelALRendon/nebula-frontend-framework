import { beforeEach, describe, expect, it } from 'vitest'
import { computed } from 'vue'
import { listHotkeys, registerHotkey, resetHotkeys } from '../src/utils/hotkeys'
import * as library from '../src/index'

beforeEach(resetHotkeys)

describe('registro de atajos', () => {
  it('los duplicados conviven y cada baja quita solo el suyo, una sola vez', () => {
    const first = registerHotkey({ keys: 'Ctrl+K', label: 'Buscar' })
    registerHotkey({ keys: 'Ctrl+K', label: 'Buscar' })
    expect(listHotkeys()).toHaveLength(2)
    first()
    first()
    expect(listHotkeys()).toHaveLength(1)
  })

  it('filtra por ámbito y es reactivo', () => {
    const shown = computed(() => listHotkeys('tabla').map((hotkey) => hotkey.keys))
    expect(shown.value).toEqual([])
    registerHotkey({ keys: 'T', label: 'Tema' })
    const off = registerHotkey({ keys: 'N', label: 'Nueva fila', scope: 'tabla' })
    expect(shown.value).toEqual(['N'])
    expect(listHotkeys()).toHaveLength(2)
    off()
    expect(shown.value).toEqual([])
  })

  it('cambiar el objeto original no altera el registro', () => {
    const hotkey = { keys: 'A', label: 'Original' }
    registerHotkey(hotkey)
    hotkey.label = 'Otra'
    expect(listHotkeys()[0].label).toBe('Original')
  })

  it('la librería expone el registro', () => {
    library.registerHotkey({ keys: 'B', label: 'B' })
    expect(library.listHotkeys()).toHaveLength(1)
  })
})
