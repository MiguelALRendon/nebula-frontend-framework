import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaStatusDot from '../src/components/NebulaStatusDot.vue'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const look = (props: Record<string, unknown>) => {
  const view = mount(NebulaStatusDot, { props })
  return { view, tone: view.classes().find((name) => name.startsWith('t-')), text: view.find('.text').exists() ? view.find('.text').text() : null }
}

describe('NebulaStatusDot', () => {
  it('un sub-estado desconocido conserva el tono explícito y muestra el texto crudo', () => {
    expect(look({ substate: 'inventado', tone: 'error' })).toMatchObject({ tone: 't-error', text: 'inventado' })
  })

  it.each([
    ['en-linea', 't-success', 'En línea'],
    ['ocupado', 't-warning', 'Ocupado'],
    ['desconectado', 't-error', 'Desconectado'],
  ])('%s muestra punto, icono y texto del catálogo, ignorando tone', (substate, tone, text) => {
    const { view, ...found } = look({ substate, tone: 'info' })
    expect(found).toEqual({ tone, text })
    expect(view.find('.dot').attributes('aria-hidden')).toBe('true')
    expect(view.find('.ic').exists()).toBe(true)
  })

  it('label sustituye el texto del catálogo y en inglés se traduce', () => {
    expect(look({ substate: 'ocupado', label: 'En llamada' }).text).toBe('En llamada')
    setLocale('en')
    expect(look({ substate: 'ocupado' }).text).toBe('Busy')
  })

  it.each([
    ['success', 'Éxito', 'Success'],
    ['info', 'Información', 'Information'],
    ['warning', 'Advertencia', 'Warning'],
    ['error', 'Error', 'Error'],
  ])('sin sub-estado ni label el tono %s se nombra', (tone, es, en) => {
    expect(look({ tone })).toMatchObject({ tone: `t-${tone}`, text: es })
    expect(look({ tone, label: '' }).text).toBe(es)
    setLocale('en')
    expect(look({ tone }).text).toBe(en)
  })
})
