import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaSegmented from '../src/components/NebulaSegmented.vue'
import { declaredIn, mediaWidths, sfcStyle } from './support/sfc-style'

enableAutoUnmount(afterEach)

describe('NebulaSegmented', () => {
  const OPTIONS = [
    { value: 'a', label: 'Lista', icon: 'rows' as const, textLabel: 'Lista' },
    { value: 'b', label: 'Tablero' },
  ]

  it('es un grupo de radios con nombre y marca el elegido', () => {
    const w = mount(NebulaSegmented, { props: { modelValue: 'a', options: OPTIONS, label: 'Vista' } })
    expect(w.attributes('role')).toBe('radiogroup')
    expect(w.attributes('aria-label')).toBe('Vista')
    const radios = w.findAll('[role=radio]')
    expect(radios.map((radio) => radio.attributes('aria-checked'))).toEqual(['true', 'false'])
    expect(radios.map((radio) => radio.classes().includes('on'))).toEqual([true, false])
    expect(radios.map((radio) => radio.attributes('aria-label'))).toEqual(['Lista', 'Tablero'])
    expect(w.findComponent(NebulaIcon).props()).toMatchObject({ name: 'rows', filled: true })
    expect(radios[0].find('span').text()).toBe('Lista')
    expect(radios[1].find('span').exists()).toBe(false)
  })

  it('el clic emite el valor de la opción', async () => {
    const w = mount(NebulaSegmented, { props: { modelValue: 'a', options: OPTIONS, label: 'Vista' } })
    await w.findAll('[role=radio]')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['b']])
  })

  it('deshabilitado desactiva el grupo y ninguna opción emite', async () => {
    const w = mount(NebulaSegmented, { props: { modelValue: 'a', options: OPTIONS, label: 'Vista', disabled: true } })
    expect(w.attributes('aria-disabled')).toBe('true')
    const radios = w.findAll('[role=radio]')
    expect(radios.map((radio) => radio.attributes('disabled') !== undefined)).toEqual([true, true])
    await radios[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('una opción deshabilitada no emite y las demás siguen activas', async () => {
    const options = [OPTIONS[0], { ...OPTIONS[1], disabled: true }]
    const w = mount(NebulaSegmented, { props: { modelValue: 'a', options, label: 'Vista' } })
    expect(w.attributes('aria-disabled')).toBeUndefined()
    const radios = w.findAll('[role=radio]')
    expect(radios.map((radio) => radio.attributes('disabled') !== undefined)).toEqual([false, true])
    await radios[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await radios[0].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['a']])
  })

  it('su estilo deshabilitado usa el token y quita el hover', () => {
    expect(declaredIn('components/NebulaSegmented.vue', 'button:disabled', 'opacity')).toBe('var(--op-disabled)')
    expect(declaredIn('components/NebulaSegmented.vue', 'button:disabled', 'cursor')).toBe('not-allowed')
    expect(sfcStyle('components/NebulaSegmented.vue')).toContain('button:hover:not(:disabled)')
  })

  it('una opción no elegida con icono no lo rellena', () => {
    const w = mount(NebulaSegmented, { props: { modelValue: 'b', options: OPTIONS, label: 'Vista' } })
    expect(w.findComponent(NebulaIcon).props('filled')).toBe(false)
  })
})

describe('NebulaSegmented densidad', () => {
  it.each([
    ['button', 'height', 'var(--h-seg)'],
    ['button', 'min-width', 'var(--h-seg)'],
    ['button', 'min-height', 'var(--tap)'],
    ['.seg', 'padding', 'var(--sp-1)'],
  ])('%s declara %s con el token %s', (selector, property, value) => {
    expect(declaredIn('components/NebulaSegmented.vue', selector, property)).toBe(value)
  })
})
