import { describe, expect, it } from 'vitest'
import { storyColor } from '../src/utils/chartStoryColors'

describe('storyColor', () => {
  it('los cuatro primeros son tonos de estado y los siguientes mezclas con tokens existentes', () => {
    expect([0, 1, 2, 3].map(storyColor)).toEqual(['var(--success-ic)', 'var(--info-ic)', 'var(--warning-ic)', 'var(--error-ic)'])
    expect(storyColor(4)).toBe('color-mix(in srgb, var(--success-ic) 55%, var(--link))')
    expect(storyColor(9)).toBe('color-mix(in srgb, var(--info-ic) 55%, var(--text-2))')
  })

  it('cicla las mezclas y nunca repite entre doce índices', () => {
    expect(storyColor(12)).toBe('color-mix(in srgb, var(--success-ic) 55%, var(--link))')
    expect(new Set(Array.from({ length: 12 }, (_, index) => storyColor(index))).size).toBe(12)
  })
})
