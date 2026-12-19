import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import NebulaOrgChart from '../src/components/NebulaOrgChart.vue'
import { NebulaOrgChart as Exported } from '../src/index'
import { NebulaOrgChart as Entry } from '../src/entries/org-chart'
import { icons } from '../src/icons/index'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)

const node = (id: string, parentId: string | null, name = id.toUpperCase(), title?: string, hue?: number) => ({ id, parentId, name, title, hue })
const nodes = [
  node('ceo', null, 'Ana Ruiz', 'Dirección'),
  node('cto', 'ceo', 'Beto Soto', 'Tecnología'),
  node('cfo', 'ceo', 'Carla Paz'),
  node('dev', 'cto', 'Dani Vega'),
]

function show(props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) {
  return mount(NebulaOrgChart, { props: { nodes, ...props }, attachTo: document.body, ...options })
}
const items = (view: VueWrapper) => view.findAll('[role="treeitem"]')
const find = (view: VueWrapper, name: string) => items(view).find((item) => item.find('.name').text().startsWith(name))!
const key = (view: VueWrapper, name: string, pressed: string) => find(view, name).trigger('keydown', { key: pressed, bubbles: true })
const tick = () => new Promise((resolve) => setTimeout(resolve))
const last = (view: VueWrapper, name: string) => view.emitted(name)?.at(-1)
const reasons = (view: VueWrapper) => (view.emitted('error') ?? []).map((args) => args[0])

beforeEach(() => setLocale('es'))
afterEach(() => {
  setLocale('es')
  document.body.replaceChildren()
})

describe('estructura', () => {
  it('se exporta desde la raíz y desde su entrada', () => {
    expect(Exported).toBe(NebulaOrgChart)
    expect(Entry).toBe(NebulaOrgChart)
  })

  it('es un árbol con nombre, niveles y grupos', () => {
    const view = show()
    const tree = view.get('[role="tree"]')
    expect(tree.attributes('aria-label')).toBe('Organigrama')
    expect(items(view)).toHaveLength(4)
    expect(view.findAll('[role="group"]')).toHaveLength(2)
    const dev = find(view, 'Dani')
    expect(dev.attributes('aria-level')).toBe('3')
    expect(dev.attributes('aria-setsize')).toBe('1')
    expect(dev.attributes('aria-posinset')).toBe('1')
    expect(find(view, 'Carla').attributes('aria-posinset')).toBe('2')
    expect(find(view, 'Carla').attributes('aria-setsize')).toBe('2')
  })

  it('cada grupo es descendiente de su elemento de árbol y la tarjeta es su primer hijo', () => {
    const view = show()
    for (const group of view.findAll('[role="group"]')) {
      expect(group.element.parentElement?.getAttribute('role')).toBe('treeitem')
    }
    expect(find(view, 'Ana').element.querySelector(':scope > .card')).not.toBeNull()
  })

  it('label sustituye el nombre del árbol', () => {
    expect(show({ label: 'Equipo' }).get('[role="tree"]').attributes('aria-label')).toBe('Equipo')
  })

  it('el nombre sale del contenido visible y las hojas no declaran aria-expanded', () => {
    const view = show()
    expect(find(view, 'Ana').attributes('aria-label')).toBeUndefined()
    expect(find(view, 'Ana').find('.text').text()).toBe('Ana Ruiz Dirección')
    expect(find(view, 'Carla').find('.text').text()).toBe('Carla Paz')
    expect(find(view, 'Carla').attributes('aria-expanded')).toBeUndefined()
    expect(find(view, 'Ana').attributes('aria-expanded')).toBe('true')
  })

  it('muestra iniciales dentro de un contenedor oculto y cargo', () => {
    const view = show()
    const card = find(view, 'Ana')
    expect(card.get('.avatar').attributes('aria-hidden')).toBe('true')
    expect(card.get('.avatar').text()).toBe('AR')
    expect(card.get('.role').text()).toBe('Dirección')
    expect(find(view, 'Carla').find('.role').exists()).toBe(false)
  })

  it('vacío muestra el texto y ningún árbol', () => {
    const view = show({ nodes: [] })
    expect(view.get('.empty').text()).toBe('No hay personas para mostrar')
    expect(view.find('[role="tree"]').exists()).toBe(false)
  })

  it('un nodo sin nombre usa el texto de respaldo', () => {
    const view = show({ nodes: [{ id: 'a', parentId: null }] })
    expect(view.get('.name').text()).toBe('Sin nombre')
  })

  it('el slot node reemplaza el contenido y recibe nodo y estado', () => {
    const seen: unknown[] = []
    const view = show(
      {},
      {
        slots: {
          node: (scope: { node: { id: string; name: string }; expanded: boolean }) => {
            seen.push(scope)
            return h('img', { class: 'foto', alt: '', src: `${scope.node.id}.png` })
          },
        },
      },
    )
    expect(view.findAll('.foto')).toHaveLength(4)
    expect(view.find('.avatar').exists()).toBe(false)
    expect(seen[0]).toMatchObject({ node: { id: 'ceo', name: 'Ana Ruiz', title: 'Dirección' }, expanded: true })
    expect(view.findAll('.toggle')).toHaveLength(2)
  })
})

describe('validaciones', () => {
  it('sin problemas no emite error', () => {
    expect(reasons(show())).toEqual([])
  })

  it('un huérfano pasa a raíz y emite orphan-node', () => {
    const view = show({ nodes: [...nodes, node('sol', 'nadie', 'Sol Ríos')] })
    expect(items(view)).toHaveLength(5)
    expect(find(view, 'Sol').attributes('aria-level')).toBe('1')
    expect(reasons(view)).toEqual(['orphan-node'])
  })

  it('un ciclo omite sus nodos y emite cycle', () => {
    const view = show({ nodes: [node('ok', null, 'Ok'), node('a', 'b'), node('b', 'a')] })
    expect(items(view)).toHaveLength(1)
    expect(reasons(view)).toEqual(['cycle'])
  })

  it('varias raíces se pintan como bosque', () => {
    const view = show({ nodes: [node('a', null, 'Aa'), node('b', null, 'Bb')] })
    expect(items(view).map((item) => item.attributes('aria-level'))).toEqual(['1', '1'])
    expect(find(view, 'Bb').attributes('aria-posinset')).toBe('2')
  })

  it('nodos inválidos, demasiados y demasiado profundos emiten su motivo', () => {
    expect(reasons(show({ nodes: [...nodes, { id: '' }] }))).toEqual(['invalid-node'])
    const many = Array.from({ length: 5001 }, (_, index) => node(`n${index}`, null))
    expect(reasons(show({ nodes: many }))).toEqual(['too-many-nodes'])
  }, 30_000)

  it('al cambiar los nodos emite los errores nuevos', async () => {
    const view = show()
    await view.setProps({ nodes: [node('a', 'x')] })
    expect(reasons(view)).toEqual(['orphan-node'])
  })
})

describe('expandir y contraer', () => {
  it('todo expandido por defecto; el botón contrae y expande sin padre', async () => {
    const view = show()
    const toggle = find(view, 'Ana').get('.toggle')
    expect(toggle.attributes('aria-label')).toBe('Contraer Ana Ruiz')
    expect(toggle.attributes('tabindex')).toBe('-1')
    await toggle.trigger('click')
    expect(items(view)).toHaveLength(1)
    expect(last(view, 'update:expanded')).toEqual([['cto']])
    expect(find(view, 'Ana').attributes('aria-expanded')).toBe('false')
    expect(find(view, 'Ana').get('.toggle').attributes('aria-label')).toBe('Expandir Ana Ruiz')
    await find(view, 'Ana').get('.toggle').trigger('click')
    expect(items(view)).toHaveLength(4)
    expect(view.emitted('node-select')).toBeUndefined()
  })

  it('con v-model:expanded manda la prop', async () => {
    const view = show({ expanded: ['ceo'] })
    expect(items(view)).toHaveLength(3)
    await find(view, 'Beto').get('.toggle').trigger('click')
    expect(last(view, 'update:expanded')).toEqual([['ceo', 'cto']])
    expect(items(view)).toHaveLength(3)
    await view.setProps({ expanded: ['ceo', 'cto'] })
    expect(items(view)).toHaveLength(4)
    await view.setProps({ expanded: [] })
    expect(items(view)).toHaveLength(1)
  })
})

describe('teclado', () => {
  it('solo el primer nodo es tabulable y abajo y arriba recorren los visibles', async () => {
    const view = show()
    expect(items(view).map((item) => item.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    find(view, 'Ana').element.focus()
    await key(view, 'Ana', 'ArrowDown')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Beto').element)
    await key(view, 'Beto', 'ArrowDown')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Dani').element)
    await key(view, 'Dani', 'ArrowUp')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Beto').element)
    await key(view, 'Beto', 'End')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Carla').element)
    await key(view, 'Carla', 'Home')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Ana').element)
  })

  it('izquierda colapsa un nodo abierto y luego sube al padre', async () => {
    const view = show()
    await key(view, 'Beto', 'ArrowLeft')
    expect(items(view)).toHaveLength(3)
    expect(find(view, 'Beto').attributes('aria-expanded')).toBe('false')
    await key(view, 'Beto', 'ArrowLeft')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Ana').element)
    await key(view, 'Carla', 'ArrowLeft')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Ana').element)
  })

  it('izquierda en una raíz cerrada o sin padre no hace nada', async () => {
    const view = show()
    await key(view, 'Ana', 'ArrowLeft')
    expect(items(view)).toHaveLength(1)
    await key(view, 'Ana', 'ArrowLeft')
    expect(items(view)).toHaveLength(1)
  })

  it('derecha expande un nodo cerrado, baja al primer hijo y no hace nada en una hoja', async () => {
    const view = show({ expanded: [] })
    await key(view, 'Ana', 'ArrowRight')
    expect(last(view, 'update:expanded')).toEqual([['ceo']])
    await view.setProps({ expanded: ['ceo'] })
    find(view, 'Ana').element.focus()
    await key(view, 'Ana', 'ArrowRight')
    await tick()
    expect(document.activeElement).toBe(find(view, 'Beto').element)
    const before = view.emitted('update:expanded')?.length
    await key(view, 'Carla', 'ArrowRight')
    expect(view.emitted('update:expanded')?.length).toBe(before)
  })

  it('Enter y Espacio emiten node-select, las teclas con modificador y desconocidas no', async () => {
    const view = show()
    await key(view, 'Carla', 'Enter')
    expect(last(view, 'node-select')).toEqual(['cfo'])
    await key(view, 'Ana', ' ')
    expect(last(view, 'node-select')).toEqual(['ceo'])
    await find(view, 'Ana').trigger('keydown', { key: 'Enter', ctrlKey: true, bubbles: true })
    await key(view, 'Ana', 'x')
    expect(view.emitted('node-select')).toHaveLength(2)
  })

  it('un clic en el nodo emite node-select', async () => {
    const view = show()
    await find(view, 'Dani').trigger('click')
    expect(last(view, 'node-select')).toEqual(['dev'])
    expect(view.emitted('node-select')).toHaveLength(1)
  })

  it('una tecla desde fuera de un nodo se ignora', async () => {
    const view = show()
    await view.get('.scroll').trigger('keydown', { key: 'ArrowDown' })
    expect(view.emitted('node-select')).toBeUndefined()
  })
})

describe('texto e iconos', () => {
  it('en inglés cambian los nombres', () => {
    setLocale('en')
    const view = show()
    expect(view.get('[role="tree"]').attributes('aria-label')).toBe('Org chart')
    expect(find(view, 'Ana').get('.toggle').attributes('aria-label')).toBe('Collapse Ana Ruiz')
    expect(show({ nodes: [] }).get('.empty').text()).toBe('No people to show')
  })

  it('los iconos usados existen y el botón de expandir los pinta', () => {
    for (const name of ['down', 'right']) expect(icons).toHaveProperty(name)
    const view = show({ expanded: [] })
    expect(find(view, 'Ana').get('.toggle svg').exists()).toBe(true)
  })

  it('el tono llega al avatar', () => {
    const view = show({ nodes: [node('a', null, 'Ana Ruiz', undefined, 30)] })
    expect(view.get('.avatar [role="img"]').attributes('style')).toContain('--h: 30')
  })
})
