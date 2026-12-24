import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(__dirname, '..', '..', '..')
const read = (path: string): string => readFileSync(join(root, path), 'utf8')
const packages = [
  { dir: 'packages/tokens', name: '@miguelalrendon/tokens' },
  { dir: 'packages/ui', name: '@miguelalrendon/ui' },
]
const manifest = (dir: string): Record<string, any> => JSON.parse(read(`${dir}/package.json`))

describe.each(packages)('metadatos de publicación de $name', ({ dir, name }) => {
  const pkg = manifest(dir)

  it('usa el scope aprobado', () => {
    expect(pkg.name).toBe(name)
    expect(pkg.private).toBeUndefined()
  })

  it('declara licencia MIT y acceso público', () => {
    expect(pkg.license).toBe('MIT')
    expect(pkg.publishConfig).toEqual({ registry: 'https://npm.pkg.github.com', access: 'public' })
  })

  it('apunta al repositorio y a su carpeta', () => {
    expect(pkg.repository.type).toBe('git')
    expect(pkg.repository.url).toBe('git+https://github.com/MiguelALRendon/nebula-frontend-framework.git')
    expect(pkg.repository.directory).toBe(dir)
    expect(pkg.homepage).toMatch(/^https:\/\/github\.com\/MiguelALRendon\/nebula-frontend-framework/)
    expect(pkg.bugs.url).toMatch(/\/issues$/)
  })

  it('incluye README y LICENSE en el paquete', () => {
    expect(pkg.files).toContain('README.md')
    expect(pkg.files).toContain('LICENSE')
    expect(read(`${dir}/LICENSE`)).toBe(read('LICENSE'))
  })

  it('el LICENSE es MIT', () => {
    expect(read(`${dir}/LICENSE`).startsWith('MIT License')).toBe(true)
  })
})

describe('contenido y dependencias', () => {
  it('declara los archivos de salida de la librería', () => {
    expect(manifest('packages/ui').files).toContain('dist')
    expect(manifest('packages/tokens').files).toContain('css')
  })

  it('no depende de lucide-vue-next', () => {
    const pkg = manifest('packages/ui')
    expect(pkg.dependencies['lucide-vue-next']).toBeUndefined()
    expect(pkg.dependencies['@lucide/vue']).toBeDefined()
  })

  it('el peer de tokens admite versiones menores de 0.x', () => {
    expect(manifest('packages/ui').peerDependencies['@miguelalrendon/tokens']).toBe('>=0.1.0 <1.0.0')
  })

  it('la demo no se publica y Changesets la ignora', () => {
    expect(manifest('apps/demo').private).toBe(true)
    expect(JSON.parse(read('.changeset/config.json')).ignore).toContain('@miguelalrendon/demo')
  })

  it('Changesets publica con acceso público desde main', () => {
    const config = JSON.parse(read('.changeset/config.json'))
    expect(config.access).toBe('public')
    expect(config.baseBranch).toBe('main')
  })

  it('todo changeset pendiente declara solo paquetes publicables con un nivel válido', () => {
    const dir = join(root, '.changeset')
    const pending = readdirSync(dir).filter((file) => file.endsWith('.md') && file !== 'README.md')
    for (const file of pending) {
      const lines = (readFileSync(join(dir, file), 'utf8').split('---')[1] ?? '').split('\n').filter((line) => line.trim() !== '')
      expect(lines.length, file).toBeGreaterThan(0)
      for (const line of lines) expect(line, file).toMatch(/^'@miguelalrendon\/(tokens|ui)': (patch|minor|major)$/)
    }
  })

  it('la firma de la auditoría avisa y no bloquea ni publish ni version (ADR 0033)', () => {
    const workflow = read('.github/workflows/release.yml')
    const block = (name: string): string => {
      const start = workflow.indexOf(`\n  ${name}:`)
      const rest = workflow.slice(start + 1)
      const end = rest.slice(rest.indexOf('\n') + 1).search(/\n {2}[a-z-]+:/)
      return end < 0 ? rest : rest.slice(0, rest.indexOf('\n') + 1 + end)
    }
    expect(block('publish')).not.toContain('audit-signoff')
    expect(block('audit-signoff')).toContain('continue-on-error: true')
    expect(block('version')).not.toContain('audit-signoff')
    expect(block('verify')).not.toContain('Firma de la auditoria')
    expect(block('audit-signoff')).toContain("compgen -G 'docs/catalog/registro-validacion/[!_]*.md'")
  })

  it('release.yml publica en GitHub Packages sin provenance ni id-token', () => {
    const workflow = read('.github/workflows/release.yml')
    const start = workflow.indexOf('\n  publish:')
    const publish = workflow.slice(start)
    expect(publish).toContain('packages: write')
    expect(publish).toContain("registry-url: 'https://npm.pkg.github.com'")
    expect(publish).toContain("scope: '@miguelalrendon'")
    expect(publish).toContain('NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}')
    expect(workflow).not.toMatch(/id-token|PROVENANCE|--provenance/)
  })

  it('publish-manual.yml es manual, aprobado por entorno e idempotente', () => {
    const workflow = read('.github/workflows/publish-manual.yml')
    expect(workflow).toMatch(/^on: workflow_dispatch$/m)
    expect(workflow).toContain('environment: npm-publish')
    expect(workflow).toContain('packages: write')
    expect(workflow).toContain("registry-url: 'https://npm.pkg.github.com'")
    expect(workflow).toContain('npm view "$name@$version"')
    expect(workflow).not.toMatch(/id-token|PROVENANCE|--provenance|NPM_TOKEN/)
    expect(workflow.indexOf('packages/tokens')).toBeLessThan(workflow.indexOf('packages/ui'))
  })
})
