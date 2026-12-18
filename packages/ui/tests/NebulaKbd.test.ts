import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaKbd from '../src/components/NebulaKbd.vue'
import { NebulaKbd as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const spoken = (view: ReturnType<typeof mount>) => view.text().replace(/\s+/g, ' ').trim()

describe('NebulaKbd', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaKbd)
  })

  it('Ctrl K pinta dos teclas y se lee «Control + K»', () => {
    const view = mount(NebulaKbd, { props: { keys: ['Ctrl', 'K'] } })
    expect(view.findAll('kbd')).toHaveLength(2)
    expect(view.findAll('kbd [aria-hidden="true"]').map((key) => key.text())).toEqual(['Ctrl', 'K'])
    expect(spoken(view)).toContain('Control')
    expect(view.findAll('.sr-only').map((part) => part.text())).toEqual(['Control', 'más', 'K'])
  })

  it('el texto visible va oculto al lector y el nombre accesible no está en aria-label', () => {
    const view = mount(NebulaKbd, { props: { keys: ['Shift'] } })
    expect(view.get('kbd').attributes('aria-label')).toBeUndefined()
    expect(view.get('kbd [aria-hidden="true"]').text()).toBe('Mayús')
    expect(view.get('kbd .sr-only').text()).toBe('Mayúsculas')
  })

  it('cambia con el idioma', () => {
    setLocale('en')
    const view = mount(NebulaKbd, { props: { keys: ['Shift', 'Enter', 'ArrowUp'] } })
    expect(view.findAll('kbd [aria-hidden="true"]').map((key) => key.text())).toEqual(['Shift', 'Enter', '↑'])
    expect(view.findAll('kbd .sr-only').map((key) => key.text())).toEqual(['Shift', 'Enter', 'Up arrow'])
  })

  it('una tecla desconocida se muestra tal cual', () => {
    const view = mount(NebulaKbd, { props: { keys: ['F12', 'constructor'] } })
    expect(view.findAll('kbd [aria-hidden="true"]').map((key) => key.text())).toEqual(['F12', 'constructor'])
    expect(view.findAll('kbd .sr-only').map((key) => key.text())).toEqual(['F12', 'constructor'])
  })

  it('usa el separador indicado y vuelve a «+» si está vacío', () => {
    expect(
      mount(NebulaKbd, { props: { keys: ['a', 'b'], separator: '·' } })
        .get('.sep [aria-hidden="true"]')
        .text(),
    ).toBe('·')
    expect(
      mount(NebulaKbd, { props: { keys: ['a', 'b'], separator: '' } })
        .get('.sep [aria-hidden="true"]')
        .text(),
    ).toBe('+')
  })

  it('una sola tecla no lleva separador', () => {
    expect(
      mount(NebulaKbd, { props: { keys: ['Esc'] } })
        .find('.sep')
        .exists(),
    ).toBe(false)
  })

  it.each([[[]], [undefined], [['', '  ']], ['Ctrl' as never]])('sin teclas válidas (%j) y sin slot no pinta nada', (keys) => {
    const view = mount(NebulaKbd, { props: { keys: keys as string[] | undefined } })
    expect(view.html()).toBe('<!--v-if-->')
  })

  it('el texto del slot se pinta en una sola tecla', () => {
    const view = mount(NebulaKbd, { slots: { default: 'Ctrl K' } })
    expect(view.findAll('kbd')).toHaveLength(1)
    expect(view.get('kbd').text()).toBe('Ctrl K')
  })

  it('el slot manda sobre keys', () => {
    const view = mount(NebulaKbd, { props: { keys: ['A', 'B'] }, slots: { default: 'Solo' } })
    expect(view.findAll('kbd')).toHaveLength(1)
  })

  it('el «más» que se lee sale del diccionario', () => {
    setLocale('en')
    const view = mount(NebulaKbd, { props: { keys: ['a', 'b'] } })
    expect(view.get('.sep .sr-only').text()).toBe('plus')
  })
})
