import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { closeShellTab, openShellTab, type ShellTab } from '../src'

const workspace = readFileSync(resolve(__dirname, '../../../apps/demo/src/stores/workspace.ts'), 'utf8')
const tab = (id: string, parent?: string): ShellTab => ({ id, title: id, parent })

describe('las pestañas de la demo usan las reglas de la librería', () => {
  it('la API pública abre un detalle junto a su grupo y lo cierra volviendo a la lista', () => {
    const open = openShellTab([tab('lista'), tab('a', 'lista'), tab('otra')], tab('b', 'lista'))
    expect(open.map(({ id }) => id)).toEqual(['lista', 'a', 'b', 'otra'])
    expect(closeShellTab(open, 'b', 'b').active).toBe('lista')
  })

  it('el estado de la demo no repite la inserción ni el cierre', () => {
    expect(workspace).toMatch(/openShellTab\(/)
    expect(workspace).toMatch(/closeShellTab\(/)
    expect(workspace).not.toMatch(/\.splice\(/)
  })
})
