import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaRating from '../src/components/NebulaRating.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function rating(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaRating, {
    props: { label: 'Calificación', modelValue: 0, 'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as number }), ...props },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const steps = (w: VueWrapper) => w.findAll('[role=radio]')
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const checked = (w: VueWrapper) => steps(w).map((step) => step.attributes('aria-checked'))
const press = async (w: VueWrapper, index: number, key: string) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  steps(w)[index].element.dispatchEvent(event)
  await nextTick()
  await nextTick()
  return event
}

describe('NebulaRating valores fuera de rango', () => {
  it.each([
    [-3, 0],
    [9, 5],
    [2.6, 3],
    [Number.NaN, 0],
  ])('modelValue %s se muestra como %s', (value, shown) => {
    const w = rating({ modelValue: value })
    expect(checked(w).filter((state) => state === 'true')).toHaveLength(shown === 0 ? 0 : 1)
    if (shown > 0) expect(steps(w)[shown - 1].attributes('aria-checked')).toBe('true')
  })

  it('un max no entero o menor que uno se acota', () => {
    expect(steps(rating({ max: 3.7 }))).toHaveLength(3)
    wrapper!.unmount()
    expect(steps(rating({ max: 0 }))).toHaveLength(1)
  })
})

describe('NebulaRating estrellas', () => {
  it('el clic en la cuarta fija 4', async () => {
    const w = rating()
    await steps(w)[3].trigger('click')
    expect(models(w)).toEqual([4])
    expect(w.findAll('.rt-step.is-on')).toHaveLength(4)
  })

  it('el clic en la ya elegida la limpia con clearable', async () => {
    const w = rating({ modelValue: 3 })
    await steps(w)[2].trigger('click')
    expect(models(w)).toEqual([0])
  })

  it('H12: limpiar con un segundo clic apaga las estrellas aunque el puntero siga encima', async () => {
    const w = rating()
    await steps(w)[3].trigger('pointerenter')
    await steps(w)[3].trigger('click')
    await steps(w)[3].trigger('pointerenter')
    await steps(w)[3].trigger('click')
    expect(models(w)).toEqual([4, 0])
    expect(w.findAll('.rt-step.is-on')).toHaveLength(0)
  })

  it('sin clearable el clic en la elegida no cambia nada', async () => {
    const w = rating({ modelValue: 3, clearable: false })
    await steps(w)[2].trigger('click')
    expect(models(w)).toBeUndefined()
  })

  it('el hover resalta sin cambiar el valor y al salir vuelve', async () => {
    const w = rating({ modelValue: 1 })
    await steps(w)[3].trigger('pointerenter')
    expect(w.findAll('.rt-step.is-on')).toHaveLength(4)
    expect(models(w)).toBeUndefined()
    await w.find('.rt-steps').trigger('pointerleave')
    expect(w.findAll('.rt-step.is-on')).toHaveLength(1)
  })

  it('solo lectura no emite ni resalta con el hover y no ofrece limpiar', async () => {
    const w = rating({ modelValue: 2, readonly: true })
    await steps(w)[4].trigger('click')
    await steps(w)[4].trigger('pointerenter')
    expect(models(w)).toBeUndefined()
    expect(w.findAll('.rt-step.is-on')).toHaveLength(2)
    expect(w.find('.rt-clear').exists()).toBe(false)
    expect(w.find('[role=radiogroup]').attributes('aria-readonly')).toBe('true')
    expect((await press(w, 1, 'ArrowRight')).defaultPrevented).toBe(true)
    expect(models(w)).toBeUndefined()
  })

  it('deshabilitado no emite, no es alcanzable con Tab ni ofrece limpiar', async () => {
    const w = rating({ modelValue: 2, disabled: true })
    await steps(w)[4].trigger('click')
    expect(models(w)).toBeUndefined()
    expect(steps(w).every((step) => step.attributes('tabindex') === '-1')).toBe(true)
    expect(w.find('.rt-clear').exists()).toBe(false)
    expect(w.find('[role=radiogroup]').attributes('aria-disabled')).toBe('true')
  })

  it('la estrella encendida se rellena y la apagada no', () => {
    const icons = rating({ modelValue: 2 })
      .findAllComponents(NebulaIcon)
      .filter((icon) => icon.props('name') === 'star')
    expect(icons.map((icon) => icon.props('filled'))).toEqual([true, true, false, false, false])
  })

  it('el botón limpiar vacía la valoración y devuelve el foco a la primera', async () => {
    const w = rating({ modelValue: 4 })
    expect(w.find('.rt-clear').attributes('aria-label')).toBe('Limpiar valoración')
    await w.find('.rt-clear').trigger('click')
    await nextTick()
    expect(models(w)).toEqual([0])
    expect(document.activeElement).toBe(steps(w)[0].element)
  })

  it('sin valor no hay botón limpiar', () => {
    expect(rating().find('.rt-clear').exists()).toBe(false)
  })

  it('el valor visible usa cifras tabulares y dice «n de max» o «Sin valoración»', () => {
    const w = rating({ modelValue: 3 })
    expect(w.find('.rt-value').text()).toBe('3 de 5')
    expect(w.find('.rt-value').classes()).toContain('n-num')
    wrapper!.unmount()
    expect(rating().find('.rt-value').text()).toBe('Sin valoración')
  })
})

describe('NebulaRating niveles', () => {
  it('con tres etiquetas muestra tres pasos y la etiqueta elegida', async () => {
    const w = rating({ mode: 'levels', max: 3, levelLabels: ['Bajo', 'Medio', 'Alto'], modelValue: 2 })
    expect(steps(w).map((step) => step.attributes('aria-label'))).toEqual(['Bajo', 'Medio', 'Alto'])
    expect(w.find('.rt-value').text()).toBe('Medio')
    expect(w.find('.rt-value').classes()).not.toContain('n-num')
    expect(w.findAll('.rt-bar')).toHaveLength(3)
    await steps(w)[2].trigger('click')
    expect(models(w)).toEqual([3])
  })

  it('sin etiquetas o con longitud distinta usa pasos numerados del diccionario', () => {
    const w = rating({ mode: 'levels', max: 3, levelLabels: ['Solo una'] })
    expect(steps(w).map((step) => step.attributes('aria-label'))).toEqual(['Nivel 1', 'Nivel 2', 'Nivel 3'])
    wrapper!.unmount()
    expect(steps(rating({ mode: 'levels', max: 2 })).map((step) => step.attributes('aria-label'))).toEqual(['Nivel 1', 'Nivel 2'])
  })
})

describe('NebulaRating teclado y ARIA', () => {
  it('el grupo es radiogroup con nombre y cada paso un radio «n de max»', () => {
    const w = rating({ modelValue: 2 })
    expect(w.find('[role=radiogroup]').attributes('aria-labelledby')).toBe(w.find('.rt-label').attributes('id'))
    expect(steps(w).map((step) => step.attributes('aria-label'))).toEqual(['1 de 5', '2 de 5', '3 de 5', '4 de 5', '5 de 5'])
    expect(checked(w)).toEqual(['false', 'true', 'false', 'false', 'false'])
  })

  it('Tab entra al paso elegido o al primero si no hay valor', () => {
    expect(steps(rating({ modelValue: 3 })).map((step) => step.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1', '-1'])
    wrapper!.unmount()
    expect(steps(rating()).map((step) => step.attributes('tabindex'))[0]).toBe('0')
  })

  it.each([
    ['ArrowRight', 2, 4],
    ['ArrowUp', 2, 4],
    ['ArrowLeft', 2, 2],
    ['ArrowDown', 2, 2],
    ['Home', 2, 1],
    ['End', 2, 5],
  ])('%s desde 3 fija %s', async (key, index, expected) => {
    const w = rating({ modelValue: 3 })
    await press(w, index, key)
    expect(models(w)).toEqual([expected])
    expect(document.activeElement).toBe(steps(w)[expected - 1].element)
  })

  it('las flechas no pasan de los extremos', async () => {
    const top = rating({ modelValue: 5 })
    await press(top, 4, 'ArrowRight')
    expect(models(top)).toBeUndefined()
    wrapper!.unmount()
    const bottom = rating({ modelValue: 1 })
    await press(bottom, 0, 'ArrowLeft')
    expect(models(bottom)).toBeUndefined()
  })

  it('Espacio y Enter confirman el paso enfocado', async () => {
    const w = rating()
    await press(w, 3, ' ')
    await press(w, 1, 'Enter')
    expect(models(w)).toEqual([4, 2])
  })

  it('Delete y Backspace limpian con clearable y no sin él', async () => {
    const w = rating({ modelValue: 3 })
    await press(w, 2, 'Delete')
    expect(models(w)).toEqual([0])
    expect(document.activeElement).toBe(steps(w)[0].element)
    await w.setProps({ modelValue: 3 })
    await press(w, 2, 'Backspace')
    expect(models(w)).toEqual([0, 0])
    wrapper!.unmount()
    const fixed = rating({ modelValue: 3, clearable: false })
    const event = await press(fixed, 2, 'Delete')
    expect(event.defaultPrevented).toBe(true)
    expect(models(fixed)).toBeUndefined()
  })

  it('otra tecla no se intercepta', async () => {
    expect((await press(rating(), 0, 'a')).defaultPrevented).toBe(false)
  })
})

describe('NebulaRating textos e iconos', () => {
  it('con el diccionario eco los textos salen del diccionario', () => {
    const w = rating({ modelValue: 2 }, { provide: provideI18n(echoI18n) })
    expect(steps(w)[0].attributes('aria-label')).toBe('⟦nebula.rating.value {"n":1,"max":5}⟧')
    expect(w.find('.rt-clear').attributes('aria-label')).toBe('⟦nebula.rating.clear⟧')
    wrapper!.unmount()
    expect(
      rating({}, { provide: provideI18n(echoI18n) })
        .find('.rt-value')
        .text(),
    ).toBe('⟦nebula.rating.none⟧')
    wrapper!.unmount()
    expect(steps(rating({ mode: 'levels', max: 2 }, { provide: provideI18n(echoI18n) }))[1].attributes('aria-label')).toBe('⟦nebula.rating.level {"n":2}⟧')
  })

  it('en inglés se traducen', () => {
    const provide = provideI18n(createI18n({ locale: 'en' }))
    const w = rating({ modelValue: 2 }, { provide })
    expect(steps(w)[1].attributes('aria-label')).toBe('2 of 5')
    expect(w.find('.rt-clear').attributes('aria-label')).toBe('Clear rating')
    wrapper!.unmount()
    expect(rating({}, { provide }).find('.rt-value').text()).toBe('No rating')
    wrapper!.unmount()
    expect(steps(rating({ mode: 'levels', max: 2 }, { provide }))[0].attributes('aria-label')).toBe('Level 1')
  })

  it('usa la estrella del registro y no Lucide directo', () => {
    expect(
      rating()
        .findAllComponents(NebulaIcon)
        .every((icon) => icon.props('name') === 'star'),
    ).toBe(true)
    expect(readFileSync(resolve(import.meta.dirname, '../src/components/NebulaRating.vue'), 'utf8')).not.toMatch(/lucide/)
  })
})

describe('NebulaRating camino feliz', () => {
  it('elegir cuatro estrellas y subir a cinco con el teclado', async () => {
    const w = rating()
    await steps(w)[3].trigger('click')
    await press(w, 3, 'ArrowRight')
    expect(models(w)).toEqual([4, 5])
    expect(checked(w)[4]).toBe('true')
  })
})
