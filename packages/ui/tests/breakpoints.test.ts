import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BP } from '../src/utils/useMedia'

const SRC = resolve(__dirname, '../src')
const TOKENS = resolve(__dirname, '../../tokens/css')
const files = (dir: string, extension: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path, extension)
    return path.endsWith(extension) ? [path] : []
  })
const widths = (path: string): string[] =>
  [...readFileSync(path, 'utf8').matchAll(/@media[^{]*\((?:max-width|width\s*<)\s*:?\s*(\d+)px\)/g)].map((match) => match[1])
const mobile = Number(/(\d+)px/.exec(BP.mobile)![1])
const tablet = Number(/(\d+)px/.exec(BP.tablet)![1])

describe('puntos de corte de CSS y de JS', () => {
  it('el punto móvil de JS es de 720 px y el de tableta de 1100', () => {
    expect([mobile, tablet]).toEqual([720, 1100])
  })

  it.each(files(SRC, '.vue').filter((path) => widths(path).length > 0))('%s solo usa los puntos de corte del sistema', (path) => {
    for (const width of widths(path)) expect([mobile, tablet]).toContain(Number(width))
  })

  it.each(files(TOKENS, '.css').filter((path) => widths(path).length > 0))('%s solo usa los puntos de corte del sistema', (path) => {
    for (const width of widths(path)) expect([mobile, tablet]).toContain(Number(width))
  })

  it.each(['components/NebulaToastHost.vue', 'components/NebulaFloatingBar.vue', 'components/internal/WindowFrame.vue', 'components/NebulaFormSection.vue'])(
    '%s cambia a móvil exactamente en el punto móvil de JS',
    (relative) => {
      expect(widths(join(SRC, relative))).toEqual([String(mobile)])
    },
  )
})
