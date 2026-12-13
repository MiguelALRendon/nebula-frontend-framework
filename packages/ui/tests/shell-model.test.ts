import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { useShellValue } from '../src/utils/shell/model'

describe('useShellValue', () => {
  it('usa el estado local cuando no hay prop ni contexto', () => {
    const emit = vi.fn()
    const value = useShellValue(() => undefined, undefined, 'a', emit)
    expect(value.value).toBe('a')
    value.value = 'b'
    expect(value.value).toBe('b')
    expect(emit).toHaveBeenCalledWith('b')
  })

  it('el contexto gana al estado local y recibe la escritura', () => {
    const shared = ref(true)
    const value = useShellValue(() => undefined, shared, false, vi.fn())
    expect(value.value).toBe(true)
    value.value = false
    expect(shared.value).toBe(false)
  })

  it('la prop gana al contexto aunque sea falsa', () => {
    const shared = ref(true)
    const emit = vi.fn()
    const value = useShellValue(() => true, shared, true, emit)
    value.value = false
    expect(value.value).toBe(true)
    expect(shared.value).toBe(true)
    expect(emit).toHaveBeenCalledWith(false)
  })
})
