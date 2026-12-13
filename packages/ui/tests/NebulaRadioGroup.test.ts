import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import NebulaRadio from '../src/components/NebulaRadio.vue'
import NebulaRadioGroup from '../src/components/NebulaRadioGroup.vue'
import type { NebulaRadioOption } from '../src/utils/choice'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

const OPTIONS: NebulaRadioOption[] = [
  { value: 'a', label: 'Uno' },
  { value: 'b', label: 'Dos' },
  { value: 'c', label: 'Tres' },
]

const group = (props: Record<string, unknown> = {}) => {
  wrapper = mount(NebulaRadioGroup, {
    props: {
      legend: 'Plan',
      options: OPTIONS,
      modelValue: undefined,
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string }),
      ...props,
    },
    attachTo: document.body,
  })
  return wrapper
}
const checked = (w: VueWrapper) => w.findAll('[role=radio]').map((radio) => radio.attributes('aria-checked'))
const press = async (w: VueWrapper, key: string, index = 0) => {
  await w.findAll('[role=radio]')[index].trigger('keydown', { key })
}

describe('NebulaRadioGroup teclado adversarial', () => {
  it.each(['Tab', 'Enter', 'Escape', 'a', 'PageDown'])('la tecla %s no cambia la selección', async (key) => {
    const w = group({ modelValue: 'a' })
    await press(w, key)
    expect(checked(w)).toEqual(['true', 'false', 'false'])
  })

  it('con el grupo deshabilitado las flechas no eligen nada', async () => {
    const w = group({ modelValue: 'a', disabled: true })
    await press(w, 'ArrowDown')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('las flechas saltan las opciones deshabilitadas', async () => {
    const w = group({ modelValue: 'a', options: [OPTIONS[0], { ...OPTIONS[1], disabled: true }, OPTIONS[2]] })
    await press(w, 'ArrowDown')
    expect(checked(w)).toEqual(['false', 'false', 'true'])
  })

  it('con todas las opciones deshabilitadas no se elige ninguna', async () => {
    const w = group({ options: OPTIONS.map((option) => ({ ...option, disabled: true })) })
    await w.find('fieldset').trigger('keydown', { key: 'ArrowDown' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('con el grupo vacío las flechas no truenan ni emiten', async () => {
    const w = group({ options: [] })
    await w.find('fieldset').trigger('keydown', { key: 'ArrowDown' })
    expect(w.findAll('[role=radio]')).toHaveLength(0)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('un modelo que no existe en las opciones deja todo sin marcar y entra por la primera', () => {
    const w = group({ modelValue: 'zzz' })
    expect(checked(w)).toEqual(['false', 'false', 'false'])
    expect(w.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('una flecha desde la leyenda entra por la primera opción', async () => {
    const w = group()
    await w.find('legend').trigger('keydown', { key: 'ArrowDown' })
    expect(w.emitted('update:modelValue')).toEqual([['a']])
  })
})

describe('NebulaRadioGroup estructura', () => {
  it('es un grupo de radios con nombre accesible de la leyenda', () => {
    const w = group()
    const fieldset = w.find('fieldset')
    expect(fieldset.attributes('role')).toBe('radiogroup')
    expect(fieldset.attributes('aria-labelledby')).toBe(w.find('legend').attributes('id'))
    expect(w.find('legend').text()).toBe('Plan')
  })

  it('el grupo vertical es el predeterminado y el horizontal cambia la clase y aria-orientation', async () => {
    const w = group()
    expect(w.find('fieldset').classes()).toContain('is-vertical')
    expect(w.find('fieldset').attributes('aria-orientation')).toBe('vertical')
    await w.setProps({ orientation: 'horizontal' })
    expect(w.find('fieldset').classes()).toContain('is-horizontal')
    expect(w.find('fieldset').attributes('aria-orientation')).toBe('horizontal')
  })

  it('deshabilitado lo declara con aria-disabled y no sin ello', async () => {
    const w = group()
    expect(w.find('fieldset').attributes('aria-disabled')).toBeUndefined()
    await w.setProps({ disabled: true })
    expect(w.find('fieldset').attributes('aria-disabled')).toBe('true')
  })

  it('la opción elegida es la única con tabindex 0', () => {
    const w = group({ modelValue: 'b' })
    expect(w.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
  })

  it('si la primera está deshabilitada y no hay elegida la parada es la segunda', () => {
    const w = group({ options: [{ ...OPTIONS[0], disabled: true }, OPTIONS[1], OPTIONS[2]] })
    expect(w.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
  })
})

describe('NebulaRadioGroup camino feliz', () => {
  it('el clic en la segunda opción quita la marca de la primera y se hunde la segunda', async () => {
    const w = group({ modelValue: 'a' })
    await w.findAll('[role=radio]')[1].trigger('click')
    expect(checked(w)).toEqual(['false', 'true', 'false'])
    expect(w.findAll('.nr').map((row) => row.classes('is-selected'))).toEqual([false, true, false])
    expect(w.findAll('[aria-checked=true]')).toHaveLength(1)
  })

  it('ArrowDown mueve y selecciona, con envoltura al llegar al final', async () => {
    const w = group({ modelValue: 'a' })
    await press(w, 'ArrowDown', 0)
    expect(checked(w)).toEqual(['false', 'true', 'false'])
    await press(w, 'ArrowRight', 1)
    await press(w, 'ArrowRight', 2)
    expect(checked(w)).toEqual(['true', 'false', 'false'])
  })

  it('ArrowUp y ArrowLeft retroceden con envoltura', async () => {
    const w = group({ modelValue: 'a' })
    await press(w, 'ArrowUp', 0)
    expect(checked(w)).toEqual(['false', 'false', 'true'])
    await press(w, 'ArrowLeft', 2)
    expect(checked(w)).toEqual(['false', 'true', 'false'])
  })

  it('una flecha cancela el desplazamiento de la página y una tecla ajena no', async () => {
    const w = group({ modelValue: 'a' })
    const arrow = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    w.findAll('[role=radio]')[0].element.dispatchEvent(arrow)
    const other = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    w.findAll('[role=radio]')[0].element.dispatchEvent(other)
    expect(arrow.defaultPrevented).toBe(true)
    expect(other.defaultPrevented).toBe(false)
  })

  it('Home y End eligen los extremos y mueven el foco', async () => {
    const w = group({ modelValue: 'b' })
    await press(w, 'End', 1)
    expect(checked(w)).toEqual(['false', 'false', 'true'])
    expect(document.activeElement).toBe(w.findAll('[role=radio]')[2].element)
    await press(w, 'Home', 2)
    expect(checked(w)).toEqual(['true', 'false', 'false'])
    expect(document.activeElement).toBe(w.findAll('[role=radio]')[0].element)
  })
})

describe('NebulaRadioGroup con radios en la ranura', () => {
  it('con el grupo deshabilitado ningún radio de la ranura es parada de tabulación', async () => {
    const w = mount(NebulaRadioGroup, {
      props: { legend: 'G', disabled: true },
      slots: { default: () => [h(NebulaRadio, { value: 'a', label: 'A' }), h(NebulaRadio, { value: 'b', label: 'B' })] },
    })
    await nextTick()
    expect(w.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['-1', '-1'])
    w.unmount()
  })

  it('al quitar un radio de la ranura la parada de tabulación se recalcula', async () => {
    const visible = ref(true)
    const Host = defineComponent({
      setup: () => () =>
        h(
          NebulaRadioGroup,
          { legend: 'G' },
          {
            default: () => [
              ...(visible.value ? [h(NebulaRadio, { value: 'a', label: 'A', key: 'a' })] : []),
              h(NebulaRadio, { value: 'b', label: 'B', key: 'b' }),
            ],
          },
        ),
    })
    const host = mount(Host, { attachTo: document.body })
    await nextTick()
    expect(host.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['0', '-1'])
    visible.value = false
    await nextTick()
    await nextTick()
    expect(host.findAll('[role=radio]').map((radio) => radio.attributes('tabindex'))).toEqual(['0'])
    host.unmount()
  })

  it('con ranura y opciones a la vez gana la ranura', () => {
    const w = mount(NebulaRadioGroup, {
      props: { legend: 'G', options: OPTIONS },
      slots: { default: () => [h(NebulaRadio, { value: 'x', label: 'X' })] },
    })
    expect(w.findAll('[role=radio]')).toHaveLength(1)
    w.unmount()
  })
})
