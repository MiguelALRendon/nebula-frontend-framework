import { describe, expect, it, vi } from 'vitest'
import { searchCommands, type CommandAction } from '../src/utils/commandSearch'
import type { NavGroup } from '../src/utils/shell/nav'

const modules: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio' },
      { id: 'bloqueado', label: 'Bloqueado', disabled: true, children: [{ id: 'oculto', label: 'Oculto' }] },
    ],
  },
  {
    label: 'Gestión',
    items: [
      {
        id: 'informes',
        label: 'Informes',
        children: [
          { id: 'ingresos', label: 'Ingresos mensuales' },
          { id: 'nivel2', label: 'Nivel dos', children: [{ id: 'nivel3', label: 'Nivel tres', children: [{ id: 'nivel4', label: 'Nivel cuatro' }] }] },
        ],
      },
      { id: 'clientes', label: 'Clientes', navigable: true, children: [{ id: 'activos', label: 'Activos' }] },
    ],
  },
]
const run = vi.fn()
const actions: CommandAction[] = [
  { id: 'tema', label: 'Cambiar de tema', run },
  { id: 'salir', label: 'Cerrar sesión', run },
]
const labels = (query: string, mods = modules, acts = actions) => searchCommands(query, mods, acts).map((result) => result.label)

describe('searchCommands', () => {
  it('con texto vacío devuelve módulos navegables y luego acciones', () => {
    expect(labels('')).toEqual(['Inicio', 'Ingresos mensuales', 'Nivel tres', 'Clientes', 'Activos', 'Cambiar de tema', 'Cerrar sesión'])
    expect(labels('   ')).toHaveLength(7)
  })

  it('omite los módulos deshabilitados, sus descendientes y los que solo agrupan', () => {
    const all = labels('')
    for (const hidden of ['Bloqueado', 'Oculto', 'Informes', 'Nivel dos', 'Nivel cuatro']) expect(all).not.toContain(hidden)
  })

  it('filtra sin distinguir acentos ni mayúsculas', () => {
    expect(labels('inicio')).toEqual(['Inicio'])
    expect(labels('INICIO')).toEqual(['Inicio'])
    expect(labels('sesion')).toEqual(['Cerrar sesión'])
    expect(labels('gestion')).toEqual(['Ingresos mensuales', 'Nivel tres', 'Clientes', 'Activos'])
  })

  it('nunca encuentra registros de negocio: solo etiquetas de módulos y acciones', () => {
    expect(labels('Acme Corporation')).toEqual([])
    expect(labels('Proyecto Atlas')).toEqual([])
  })

  it('devuelve la elección, el tipo y la ruta del grupo', () => {
    const [first] = searchCommands('ingresos', modules, actions)
    expect(first).toMatchObject({ kind: 'module', id: 'ingresos', path: 'Gestión / Informes' })
    expect(first.choice).toEqual({ kind: 'module', item: modules[1].items[0].children![0] })
    const [action] = searchCommands('tema', modules, actions)
    expect(action).toMatchObject({ kind: 'action', id: 'tema', path: '' })
    expect(action.choice).toEqual({ kind: 'action', action: actions[0] })
  })

  it('tolera datos hostiles sin lanzar', () => {
    const hostile = [
      null,
      7,
      { label: 5, items: 'x' },
      { items: [{ id: 'a', label: 'Sin grupo' }] },
      { label: 'G', items: [null, { id: 'b' }, { id: 'c', label: '  ' }] },
    ]
    const bad = [null, 'x', { id: 'a', label: 'Sin run' }, { id: 'b', label: '', run }, { id: 'c', label: 'Válida', run }]
    expect(labels('', hostile as unknown as NavGroup[], bad as unknown as CommandAction[])).toEqual(['Sin grupo', 'Válida'])
    expect(searchCommands(undefined as unknown as string, modules, actions)).toHaveLength(7)
    expect(searchCommands('', undefined as unknown as NavGroup[], undefined as unknown as CommandAction[])).toEqual([])
  })

  it('maneja miles de acciones', () => {
    const many = Array.from({ length: 5000 }, (_, index) => ({ id: `a${index}`, label: `Acción ${index}`, run }))
    expect(searchCommands('', [], many)).toHaveLength(5000)
    expect(searchCommands('acción 4999', [], many)).toHaveLength(1)
  })

  it('respeta el límite de profundidad de la barra lateral', () => {
    expect(labels('cuatro')).toEqual([])
  })
})

describe('searchCommands por ruta', () => {
  const deep: NavGroup[] = [
    {
      label: 'General',
      items: [
        {
          id: 'n',
          label: 'Ñandú Ación',
          children: [
            { id: 'p', label: 'Profundo' },
            { id: 'q', label: 'Otro' },
          ],
        },
      ],
    },
    { label: 'Ventas', items: [{ id: 'v', label: 'Pedidos' }] },
  ]
  it('busca por la ruta completa con > o /, sin acentos ni mayúsculas', () => {
    expect(labels('General > Ñandú Ación > Profundo', deep, [])).toEqual(['Profundo'])
    expect(labels('general/nandu acion/profundo', deep, [])).toEqual(['Profundo'])
  })
  it('busca por el nombre de un padre', () => {
    expect(labels('nandu', deep, [])).toEqual(['Profundo', 'Otro'])
  })
  it('los caracteres especiales no se interpretan como expresión regular', () => {
    expect(labels('(', deep, [])).toEqual([])
    expect(labels('.*', deep, [])).toEqual([])
    expect(labels('[', deep, [])).toEqual([])
  })
})
