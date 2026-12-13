import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaRadio from '../src/components/NebulaRadio.vue'
import NebulaRadioGroup from '../src/components/NebulaRadioGroup.vue'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

const radio = (props: Record<string, unknown> = {}) => {
  wrapper = mount(NebulaRadio, { props: { value: 'a', label: 'Opción A', ...props }, attachTo: document.body })
  return wrapper
}

describe('NebulaRadio bloqueos', () => {
  it('deshabilitado no emite al hacer clic', async () => {
    const w = radio({ disabled: true })
    await w.find('button').trigger('click')
    w.find('button').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.find('button').attributes('disabled')).toBeDefined()
    expect(w.classes()).toContain('is-disabled')
  })

  it('ya elegido no vuelve a emitir', async () => {
    const w = radio({ modelValue: 'a' })
    await w.find('button').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('deshabilitado queda fuera del orden de tabulación', () => {
    expect(radio({ disabled: true }).find('button').attributes('tabindex')).toBe('-1')
  })

  it('sin valor elegido no queda marcado ni hundido', () => {
    const w = radio({ modelValue: undefined })
    expect(w.find('button').attributes('aria-checked')).toBe('false')
    expect(w.classes()).not.toContain('is-selected')
  })

  it('un modelo con el mismo texto pero otro tipo no lo marca', () => {
    expect(radio({ value: 1, modelValue: '1' }).find('button').attributes('aria-checked')).toBe('false')
  })
})

describe('NebulaRadio atributos', () => {
  it('sin name no escribe campo oculto', () => {
    expect(radio({ modelValue: 'a' }).find('input').exists()).toBe(false)
  })

  it('con name y elegido escribe el valor en un campo oculto', () => {
    const input = radio({ modelValue: 'a', name: 'tipo' }).find('input')
    expect(input.attributes('name')).toBe('tipo')
    expect(input.element.value).toBe('a')
  })

  it('con name y sin elegir no escribe campo oculto', () => {
    expect(radio({ modelValue: 'b', name: 'tipo' }).find('input').exists()).toBe(false)
  })

  it('el nombre accesible sale de la etiqueta visible', () => {
    const w = radio()
    const labelId = w.find('.nr-label').attributes('id')!
    expect(labelId).toMatch(/\S/)
    expect(w.find('button').attributes('aria-labelledby')).toBe(labelId)
    expect(w.find('.nr-label').text()).toBe('Opción A')
  })

  it('el punto interno existe y es decorativo del botón', () => {
    expect(radio().find('button .nr-dot').exists()).toBe(true)
  })
})

describe('NebulaRadio dentro de un grupo', () => {
  const inGroup = (groupProps: Record<string, unknown>, radios: Record<string, unknown>[]) => {
    wrapper = mount(NebulaRadioGroup, {
      props: { legend: 'Grupo', ...groupProps },
      slots: { default: () => radios.map((props) => h(NebulaRadio, props)) },
      attachTo: document.body,
    })
    return wrapper
  }

  it('un radio deshabilitado del grupo no se elige', async () => {
    const w = inGroup({}, [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
    ])
    await w.findAll('button')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('el grupo deshabilitado bloquea a sus radios', async () => {
    const w = inGroup({ disabled: true }, [{ value: 'a', label: 'A' }])
    await w.find('button').trigger('click')
    expect(w.find('button').attributes('disabled')).toBeDefined()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('el name del grupo llega al campo oculto del elegido', () => {
    const w = inGroup({ modelValue: 'b', name: 'g' }, [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ])
    expect(w.findAll('input')).toHaveLength(1)
    expect(w.find('input').attributes('name')).toBe('g')
  })

  it('el name propio gana al del grupo', () => {
    const w = inGroup({ modelValue: 'a', name: 'g' }, [{ value: 'a', label: 'A', name: 'propio' }])
    expect(w.find('input').attributes('name')).toBe('propio')
  })

  it('al desmontar un radio ya no cuenta para la parada de tabulación', async () => {
    const w = mount(NebulaRadioGroup, {
      props: {
        legend: 'G',
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ],
      },
      attachTo: document.body,
    })
    wrapper = w
    expect(w.findAll('button').map((b) => b.attributes('tabindex'))).toEqual(['0', '-1'])
    await w.setProps({ options: [{ value: 'b', label: 'B' }] })
    expect(w.findAll('button').map((b) => b.attributes('tabindex'))).toEqual(['0'])
  })

  it('un radio elegido en el grupo se hunde', () => {
    const w = inGroup({ modelValue: 'a' }, [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ])
    expect(w.findAll('label').map((l) => l.classes('is-selected'))).toEqual([true, false])
  })
})

describe('NebulaRadio camino feliz', () => {
  it('elegir emite su valor y al recibirlo queda hundido', async () => {
    const w = radio()
    await w.find('button').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['a']])
    await w.setProps({ modelValue: 'a' })
    expect(w.classes()).toContain('is-selected')
    expect(w.find('button').attributes('aria-checked')).toBe('true')
  })
})
