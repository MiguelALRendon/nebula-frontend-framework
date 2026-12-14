import { describe, expect, it } from 'vitest'
import { NEBULA_TONES, resolveTone, toneClass, toneIcon, toneRole } from '../src/utils/tones'

describe('tonos de retroalimentación', () => {
  it('son exactamente cuatro, cada uno con su icono', () => {
    expect(NEBULA_TONES).toEqual(['success', 'info', 'warning', 'error'])
    expect(Object.keys(toneIcon)).toEqual([...NEBULA_TONES])
  })

  it.each(['neutral', '', 'Error', undefined, null, 3, '__proto__'])('un valor desconocido %j cae a info', (value) => {
    expect([resolveTone(value), toneClass(value), toneRole(value)]).toEqual(['info', 't-info', 'status'])
  })

  it('advertencia y error se anuncian como alerta; éxito e información como estado', () => {
    expect(NEBULA_TONES.map(toneRole)).toEqual(['status', 'status', 'alert', 'alert'])
    expect(NEBULA_TONES.map(toneClass)).toEqual(['t-success', 't-info', 't-warning', 't-error'])
  })
})
