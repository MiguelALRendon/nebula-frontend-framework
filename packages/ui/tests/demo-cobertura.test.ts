import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const UI = resolve(__dirname, '../src')
const DEMO = resolve(__dirname, '../../../apps/demo/src')
const MOUNTED_BY_PROVIDER = ['NebulaGlassMenu', 'NebulaToastHost', 'NebulaTooltipHost', 'NebulaConfirm', 'NebulaPrompt']
const SERVICES: Record<string, RegExp> = { NebulaConfirm: /\bconfirm\(\{/, NebulaPrompt: /\bprompt\(\{/ }

const exported = [...readFileSync(resolve(UI, 'index.ts'), 'utf8').matchAll(/export \{ default as (\w+) \} from '\.\/(?:components|charts)\//g)].map(
  (match) => match[1],
)
const demo = readdirSync(DEMO, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.vue'))
  .map((file) => readFileSync(resolve(DEMO, file), 'utf8'))
  .join('\n')
const provider = readFileSync(resolve(UI, 'components/NebulaProvider.vue'), 'utf8')
const renders = (source: string, name: string): boolean => new RegExp(`<${name}[\\s/>]`).test(source)
const shown = (name: string): boolean =>
  renders(demo, name) ||
  (MOUNTED_BY_PROVIDER.includes(name) && renders(provider, name) && renders(demo, 'NebulaProvider') && (SERVICES[name]?.test(demo) ?? true))

describe('la demo muestra todos los componentes exportados', () => {
  it('reconoce lo que la librería exporta y descarta lo que no se usa', () => {
    expect(exported.length).toBeGreaterThan(80)
    expect(shown('ComponenteInexistente')).toBe(false)
  })

  it.each(exported)('%s aparece en la demo', (name) => {
    expect(shown(name)).toBe(true)
  })
})
