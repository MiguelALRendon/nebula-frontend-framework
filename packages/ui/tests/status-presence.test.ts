import { describe, expect, it } from 'vitest'
import { icons } from '../src/icons'
import { en } from '../src/utils/i18n/en'
import { es } from '../src/utils/i18n/es'
import { hasStatus, resolveStatus } from '../src/utils/status'

describe('sub-estados de presencia', () => {
  it.each([
    ['en-linea', 'success'],
    ['ocupado', 'warning'],
    ['desconectado', 'error'],
  ])('%s ya está cargado con su tono, icono y texto', (id, tone) => {
    expect(hasStatus(id)).toBe(true)
    const status = resolveStatus(id)
    expect(status.tone).toBe(tone)
    expect(icons[status.icon]).toBeDefined()
    for (const dictionary of [es, en]) expect((dictionary as Record<string, string>)[status.labelKey]).toBeTruthy()
  })
})
