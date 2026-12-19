import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaResult from '../src/components/NebulaResult.vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const VARIANTS = [
  ['success', 'success', 'success', '', 'Operación completada', 'Operation completed'],
  ['403', 'warning', 'lock', '403', 'Sin permiso', 'Access denied'],
  ['404', 'info', 'search', '404', 'No encontrado', 'Not found'],
  ['500', 'error', 'error', '500', 'Error del servidor', 'Server error'],
  ['offline', 'error', 'wifi-off', '', 'Sin conexión', 'Offline'],
] as const

const code = (wrapper: ReturnType<typeof mount>) => (wrapper.find('.code').exists() ? wrapper.find('.code').text() : '')

describe('NebulaResult', () => {
  it.each(VARIANTS)('la variante %s fija tono %s, icono %s y código', (variant, tone, icon, digits, spanish, english) => {
    const wrapper = mount(NebulaResult, { props: { variant } })
    expect(wrapper.classes()).toContain(`t-${tone}`)
    expect(wrapper.findComponent(NebulaIcon).props('name')).toBe(icon)
    expect([code(wrapper), wrapper.find('h2').text()]).toEqual([digits, spanish])
    setLocale('en')
    expect(mount(NebulaResult, { props: { variant } }).find('h2').text()).toBe(english)
  })

  it('cada variante tiene título y descripción propios', () => {
    const mounted = VARIANTS.map(([variant]) => mount(NebulaResult, { props: { variant } }))
    expect(new Set(mounted.map((wrapper) => wrapper.find('h2').text())).size).toBe(5)
    expect(new Set(mounted.map((wrapper) => wrapper.find('.description').text())).size).toBe(5)
  })

  it('el código usa cifras tabulares', () => {
    expect(
      mount(NebulaResult, { props: { variant: '403' } })
        .find('.code')
        .classes(),
    ).toContain('n-num')
  })

  it.each(['418', '', 'toString', '__proto__'])('la variante desconocida %j cae en 500', (variant) => {
    const wrapper = mount(NebulaResult, { props: { variant: variant as never } })
    expect([code(wrapper), wrapper.find('h2').text()]).toEqual(['500', 'Error del servidor'])
  })

  it('título y descripción propios sustituyen a los del diccionario y los slots se dibujan', () => {
    const wrapper = mount(NebulaResult, {
      props: { variant: 'success', title: 'Pago recibido', description: 'Folio 12' },
      slots: { actions: '<button>Volver</button>', extra: '<em>Detalle</em>' },
    })
    expect([wrapper.find('h2').text(), wrapper.find('.description').text()]).toEqual(['Pago recibido', 'Folio 12'])
    expect([wrapper.find('.actions button').text(), wrapper.find('.extra em').text()]).toEqual(['Volver', 'Detalle'])
  })

  it('sin slots no dibuja contenedores vacíos', () => {
    const wrapper = mount(NebulaResult, { props: { variant: 'offline' } })
    expect([wrapper.find('.actions').exists(), wrapper.find('.extra').exists()]).toEqual([false, false])
  })
})
