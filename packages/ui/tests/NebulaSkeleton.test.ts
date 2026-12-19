import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaSkeleton from '../src/components/NebulaSkeleton.vue'

enableAutoUnmount(afterEach)

describe('NebulaSkeleton', () => {
  it('es decorativo y aplica ancho, alto y radio', () => {
    const w = mount(NebulaSkeleton, { props: { w: '40px', h: '8px', r: '2px' } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.attributes('style')).toContain('40px')
    expect(w.attributes('style')).toContain('8px')
    expect(w.attributes('style')).toContain('2px')
  })
})
