import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolveState } from '../src/utils/stateLook'

const t = (key: string) => `[${key}]`

describe('resolveState', () => {
  it('sin clave, tono ni texto no hay estado', () => {
    expect(resolveState({}, t)).toBeNull()
    expect(resolveState({ key: '  ', label: '' }, t)).toBeNull()
  })

  it('una clave del catálogo da su tono, icono y texto traducido', () => {
    expect(resolveState({ key: 'aprobado' }, t)).toEqual({ tone: 'success', icon: 'success', text: '[nebula.status.aprobado]' })
  })

  it('una clave desconocida cae a información con la clave como texto', () => {
    expect(resolveState({ key: 'inventado' }, t)).toEqual({ tone: 'info', icon: 'info', text: 'inventado' })
  })

  it('el dato del consumidor manda sobre el catálogo', () => {
    expect(resolveState({ key: 'aprobado', tone: 'error', label: 'Propio', icon: 'star' }, t)).toEqual({ tone: 'error', icon: 'star', text: 'Propio' })
    expect(resolveState({ key: 'aprobado', tone: 'error' }, t)).toEqual({ tone: 'error', icon: 'error', text: '[nebula.status.aprobado]' })
  })

  it('solo con tono usa el nombre del tono y un tono inválido se normaliza', () => {
    expect(resolveState({ tone: 'warning' }, t)).toEqual({ tone: 'warning', icon: 'warning', text: '[nebula.tone.warning]' })
    expect(resolveState({ tone: 'rosa' }, t)?.tone).toBe('info')
  })

  it('un icono desconocido o que no es texto cae al respaldo', () => {
    expect(resolveState({ tone: 'success', icon: 'no-existe' }, t)?.icon).toBe('success')
    expect(resolveState({ tone: 'success', icon: 5 as unknown as string }, t)?.icon).toBe('success')
  })

  it('compone statusLook en lugar de repetir la lógica del catálogo', () => {
    const source = readFileSync(resolve(__dirname, '../src/utils/stateLook.ts'), 'utf8')
    expect(source).toMatch(/from '\.\/statusLook'/)
    expect(source).not.toMatch(/hasStatus|resolveStatus|resolveTone|toneIcon/)
  })
})
