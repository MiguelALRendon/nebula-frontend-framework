import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaStatusPipeline from '../src/components/NebulaStatusPipeline.vue'
import NebulaTag from '../src/components/NebulaTag.vue'
import { NebulaStatusPipeline as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => setLocale('es'))

const stages = [
  { id: 'a', label: 'Captura' },
  { id: 'b', label: 'Revisión', state: 'en-revision' },
  { id: 'c', label: 'Pago', tone: 'success' as const },
  { id: 'd', label: 'Cierre', state: 'inventado', icon: 'no-existe' },
]
const pipeline = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(NebulaStatusPipeline, { props: { stages, current: 'b', ...props }, slots })

describe('NebulaStatusPipeline', () => {
  it('sin etapas o con algo que no es lista muestra el texto vacío', () => {
    for (const value of [[], null, 'x']) {
      const view = pipeline({ stages: value })
      expect(view.find('ol').exists()).toBe(false)
      expect(view.find('.empty').text()).toBe('Sin etapas')
    }
  })

  it('un current inexistente no marca ninguna etapa y no lanza', () => {
    const view = pipeline({ current: 'zz' })
    expect(view.findAll('[aria-current]')).toHaveLength(0)
    expect(view.findAll('.is-past')).toHaveLength(0)
    expect(view.findAll('li')).toHaveLength(4)
  })

  it('resalta solo la etapa actual con aria-current y distingue las anteriores', () => {
    const view = pipeline()
    const items = view.findAll('li')
    expect(items.map((item) => item.attributes('aria-current'))).toEqual([undefined, 'step', undefined, undefined])
    expect(items.map((item) => item.classes().filter((name) => name.startsWith('is-')))).toEqual([['is-past'], ['is-current'], [], []])
  })

  it('el texto accesible dice la posición y cuál es la actual', () => {
    const items = pipeline().findAll('li')
    expect(items[0].find('.sr-only').text()).toBe('Etapa 1 de 4.')
    expect(items[1].find('.sr-only').text()).toBe('Etapa 2 de 4, actual.')
    setLocale('en')
    expect(pipeline().findAll('li')[1].find('.sr-only').text()).toBe('Stage 2 of 4, current.')
  })

  it('cada estado lleva icono y texto sobre cuatro tonos y una clave desconocida no lanza', () => {
    const tags = pipeline().findAllComponents(NebulaTag)
    expect(tags.map((tag) => tag.text())).toEqual(['En revisión', 'Éxito', 'inventado'])
    expect(tags.map((tag) => tag.props('tone'))).toEqual(['info', 'success', 'info'])
    expect(tags.map((tag) => tag.props('icon'))).toEqual(['eye', 'success', 'info'])
    expect(tags.every((tag) => tag.find('.ic').exists() && tag.find('.text').text() !== '')).toBe(true)
  })

  it('las etapas son de solo lectura y no tienen elementos enfocables', () => {
    expect(pipeline().findAll('button, a, input, [tabindex]')).toHaveLength(0)
  })

  it('el slot stage sustituye el contenido de cada etapa', () => {
    const view = mount(NebulaStatusPipeline, {
      props: { stages, current: 'c' },
      slots: { stage: '<template #stage="{ stage, index, current }"><b class="mine">{{ index }}{{ stage.id }}{{ current }}</b></template>' },
    })
    expect(view.findAll('.mine').map((node) => node.text())).toEqual(['0afalse', '1bfalse', '2ctrue', '3dfalse'])
  })

  it('la librería no incluye estados de negocio en el componente', () => {
    const source = readFileSync(resolve(__dirname, '../src/components/NebulaStatusPipeline.vue'), 'utf8')
    expect(source).not.toMatch(/borrador|aprobado|pagado|draft|approved|paid/i)
  })

  it('se exporta desde la librería', () => {
    expect(Exported).toBe(NebulaStatusPipeline)
  })
})
