import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaCheckbox from '../src/components/NebulaCheckbox.vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaCheckbox', () => {
  it.each([
    [{ modelValue: false }, 'false', true],
    [{ modelValue: true }, 'true', false],
    [{ modelValue: false, indeterminate: true }, 'mixed', true],
  ])('con %j expone aria-checked %s y al pulsar pide %s', async (props, checked, next) => {
    const w = mount(NebulaCheckbox, { props: { label: 'Elegir', ...props } })
    expect(w.attributes('aria-checked')).toBe(checked)
    expect(w.attributes('aria-label')).toBe('Elegir')
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[next]])
  })

  it('deshabilitado usa disabled real, conserva el estado y no emite al pulsar', async () => {
    const w = mount(NebulaCheckbox, { props: { label: 'Elegir', modelValue: true, disabled: true } })
    expect(w.attributes('disabled')).toBeDefined()
    expect(w.attributes('aria-checked')).toBe('true')
    await w.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('sin disabled queda habilitado y su estilo deshabilitado usa el token', () => {
    expect(mount(NebulaCheckbox, { props: { label: 'Elegir', modelValue: false } }).attributes('disabled')).toBeUndefined()
    expect(declaredIn('components/NebulaCheckbox.vue', '.cb:disabled', 'opacity')).toBe('var(--op-disabled)')
    expect(declaredIn('components/NebulaCheckbox.vue', '.cb:disabled', 'cursor')).toBe('not-allowed')
  })
})

describe('NebulaCheckbox densidad', () => {
  it.each([
    ['.cb', 'width', 'var(--check-size)'],
    ['.cb', 'height', 'var(--check-size)'],
    ['.cb', 'min-width', 'var(--tap)'],
    ['.cb', 'min-height', 'var(--tap)'],
  ])('%s declara %s con el token %s', (selector, property, value) => {
    expect(declaredIn('components/NebulaCheckbox.vue', selector, property)).toBe(value)
  })
})
