import { describe, expect, it } from 'vitest'
import { resolveStackMode, STACK_MODES } from '../src/utils/chartTypes'

describe('resolveStackMode', () => {
  it('un modo desconocido o ausente cae a absoluto', () => {
    for (const value of ['mal', undefined, null, 3, '']) expect(resolveStackMode(value)).toBe('absolute')
  })

  it('conserva los modos válidos', () => {
    expect(STACK_MODES).toEqual(['absolute', 'percent'])
    expect(resolveStackMode('percent')).toBe('percent')
    expect(resolveStackMode('absolute')).toBe('absolute')
  })
})
