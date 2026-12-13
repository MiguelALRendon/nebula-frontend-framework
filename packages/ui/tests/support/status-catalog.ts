import type { StatusTone } from '../../src/utils/status'

export interface CatalogRow {
  id: string
  section: string
  tone: string
  icon: string
  es: string
  en: string
}

export const TONES: StatusTone[] = ['success', 'info', 'warning', 'error']
export const SECTION_TONES: Record<string, string> = { Información: 'informacion', Éxito: 'exito', Advertencia: 'advertencia', Error: 'error' }
const REUSED_KEYS: Record<string, string> = { 'circle-check': 'success', 'triangle-alert': 'warning', 'circle-x': 'error' }

const cellsOf = (line: string) =>
  line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
const isData = (cells: string[], header: string) => cells.length > 0 && cells[0] !== header && !/^-+$/.test(cells[0])

function sections(markdown: string): [string, string[]][] {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((chunk) => {
      const [title, ...lines] = chunk.split('\n')
      return [title.trim(), lines.filter((line) => line.startsWith('|'))]
    })
}

export function toneNames(markdown: string): Map<string, string> {
  const table = sections(markdown).find(([title]) => title === 'Correspondencia de tonos')
  if (!table) throw new Error('el catálogo no declara la correspondencia de tonos')
  return new Map(
    table[1]
      .map(cellsOf)
      .filter((cells) => isData(cells, 'tono'))
      .map(([name, token]) => [name, token.match(/`(\w+)`/)?.[1] ?? '']),
  )
}

export function catalogRows(markdown: string): CatalogRow[] {
  return sections(markdown)
    .filter(([title]) => title in SECTION_TONES)
    .flatMap(([section, lines]) =>
      lines
        .map(cellsOf)
        .filter((cells) => isData(cells, 'id'))
        .map((cells) => {
          if (cells.length !== 5 || cells.some((cell) => cell === '')) throw new Error(`fila incompleta en ${section}: ${cells.join(' | ')}`)
          const [id, tone, icon, es, en] = cells
          return { id, section, tone, icon, es, en }
        }),
    )
}

export const registryKey = (lucideName: string) => REUSED_KEYS[lucideName] ?? lucideName
export const pascalCase = (name: string) =>
  name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
