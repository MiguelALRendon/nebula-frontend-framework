import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaSwitch from '../src/components/NebulaSwitch.vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaSwitch', () => {
  it('es un interruptor con nombre que alterna su valor', async () => {
    const w = mount(NebulaSwitch, { props: { modelValue: false, label: 'Avisos' } })
    expect(w.attributes()).toMatchObject({ role: 'switch', 'aria-checked': 'false', 'aria-label': 'Avisos' })
    expect(w.classes()).not.toContain('on')
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    const on = mount(NebulaSwitch, { props: { modelValue: true, label: 'Avisos' } })
    expect(on.classes()).toContain('on')
    await on.trigger('click')
    expect(on.emitted('update:modelValue')).toEqual([[false]])
  })

  it('deshabilitado no emite', async () => {
    const w = mount(NebulaSwitch, { props: { modelValue: false, label: 'Avisos', disabled: true } })
    expect(w.attributes('disabled')).toBeDefined()
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('NebulaSwitch densidad', () => {
  const FILE = 'components/NebulaSwitch.vue'

  it.each([
    ['.sw', 'width', 'var(--sw-w)'],
    ['.sw', 'height', 'var(--sw-h)'],
    ['.sw', 'min-width', 'var(--tap)'],
    ['.sw', 'min-height', 'var(--tap)'],
    ['.knob', 'width', 'var(--knob)'],
  ])('%s declara %s con el token %s', (selector, property, value) => {
    expect(declaredIn(FILE, selector, property)).toBe(value)
  })

  it('ninguna medida de la pista ni del pulgar queda en píxeles', () => {
    expect(sfcStyle(FILE)).not.toMatch(/\b(width|height|top|left):\s*\d+px|translateX\(\d+px\)/)
  })
})
