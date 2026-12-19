import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'
import * as lucide from '@lucide/vue'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BUILT_IN_ICONS } from './support/icon-registry'

type Registry = typeof import('../src/icons')

const here = dirname(fileURLToPath(import.meta.url))
const glyphs = lucide as unknown as Record<string, Component>
const inherited = ['__proto__', 'toString', 'constructor', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', '__defineGetter__']

let registry: Registry
let NebulaIcon: typeof import('../src/components/NebulaIcon.vue').default

enableAutoUnmount(afterEach)

beforeEach(async () => {
  vi.resetModules()
  registry = await import('../src/icons')
  NebulaIcon = (await import('../src/components/NebulaIcon.vue')).default
})

afterEach(() => {
  vi.restoreAllMocks()
})

const probe = (name: string) =>
  defineComponent({
    name,
    props: { size: Number, strokeWidth: Number },
    setup: (props) => () => h('i', { 'data-probe': name, 'data-size': props.size, 'data-stroke': props.strokeWidth }),
  })
const draw = (name: string, props: Record<string, unknown> = {}) => mount(NebulaIcon, { props: { name, ...props } })
const probeOf = (name: string) => draw(name).find('[data-probe]')

describe('NebulaIcon con nombres que no están registrados', () => {
  it.each(['no-existe', '', 'Home', 'HOME', ' home', 'home ', 'House', 'circle-x', ...inherited])('%j no lanza, avisa una sola vez y no pinta nada', (name) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error')
    const wrapper = draw(name)
    draw(name)
    expect(wrapper.find('svg').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
    expect([warn.mock.calls, error.mock.calls]).toEqual([[[`Icono sin registrar: «${name}».`]], []])
  })

  it.each([
    [null, 'registerIcons necesita un objeto de iconos'],
    ['home', 'registerIcons necesita un objeto de iconos'],
    [{ '': () => null }, 'Icono no válido: «»'],
    [{ '  ': () => null }, 'Icono no válido'],
    [{ roto: 'House' }, 'Icono no válido: «roto»'],
    [{ bien: () => null, mal: null }, 'Icono no válido: «mal»'],
  ])('registerIcons rechaza %j sin registrar nada', (extra, message) => {
    const before = Object.keys(registry.icons)
    expect(() => registry.registerIcons(extra as never)).toThrow(message)
    expect(Object.keys(registry.icons)).toEqual(before)
  })

  it.each([
    [{ size: -8, stroke: -1 }, '20', '2.5'],
    [{ size: 0, stroke: 0 }, '20', '2.5'],
    [{ size: Number.NaN, stroke: Number.POSITIVE_INFINITY }, '20', '2.5'],
  ])('con %j usa el tamaño y el trazo por defecto', (props, size, stroke) => {
    registry.registerIcons({ 'erp-medida': probe('Medida') })
    const painted = draw('erp-medida', props).find('[data-probe]')
    expect([painted.attributes('data-size'), painted.attributes('data-stroke')]).toEqual([size, stroke])
  })

  it.each(inherited)('%j no figura en el registro de fábrica', (name) => {
    expect(registry.icons[name]).toBeUndefined()
  })

  it('al cambiar a un nombre desconocido retira el svg anterior y al volver lo repone', async () => {
    const wrapper = draw('home')
    await wrapper.setProps({ name: 'no-existe' })
    expect(wrapper.find('svg').exists()).toBe(false)
    await wrapper.setProps({ name: 'bell' })
    expect(wrapper.find('svg.lucide-bell').exists()).toBe(true)
  })
})

describe('registro de fábrica, sin AnimateIcons', () => {
  it('declara exactamente los 123 nombres esperados, sin sobrantes ni faltantes', () => {
    expect(BUILT_IN_ICONS).toHaveLength(123)
    expect(Object.keys(registry.icons).sort()).toEqual(BUILT_IN_ICONS.map(([name]) => name).sort())
  })

  it.each(BUILT_IN_ICONS)('%s es el componente %s de @lucide/vue', (name, glyph) => {
    expect(typeof glyphs[glyph]).toBe('function')
    expect(registry.icons[name]).toBe(glyphs[glyph])
  })

  it.each(BUILT_IN_ICONS)('NebulaIcon pinta %s con el dibujo de %s, 20 px y trazo 2.5', (name, glyph) => {
    const reference = mount(glyphs[glyph]).element
    const painted = draw(name).element
    expect(painted.nodeName.toLowerCase()).toBe('svg')
    expect(painted.childElementCount).toBeGreaterThan(0)
    expect(painted.innerHTML).toBe(reference.innerHTML)
    expect(['lucide', 'n-icon'].filter((name) => !painted.classList.contains(name))).toEqual([])
    expect(['width', 'height', 'stroke-width', 'aria-hidden'].map((key) => painted.getAttribute(key))).toEqual(['20', '20', '2.5', 'true'])
  })

  it('NebulaIcon aplica el tamaño, el trazo y el relleno pedidos', () => {
    const painted = draw('home', { size: 32, stroke: 1, filled: true }).element
    expect(['width', 'height', 'stroke-width'].map((key) => painted.getAttribute(key))).toEqual(['32', '32', '1'])
    expect(painted.classList.contains('is-filled')).toBe(true)
  })

  it('sin pedirlo no marca el icono como relleno', () => {
    expect(draw('home').element.classList.contains('is-filled')).toBe(false)
  })

  it('las dependencias de ejecución son @lucide/vue y las diferidas de cada subruta: Tiptap, Vue Flow, frappe-gantt y pdfjs-dist', () => {
    const manifest = JSON.parse(readFileSync(resolve(here, '../package.json'), 'utf8'))
    expect(Object.keys(manifest.dependencies)).toEqual([
      '@lucide/vue',
      '@tiptap/pm',
      '@tiptap/starter-kit',
      '@tiptap/vue-3',
      '@vue-flow/core',
      'frappe-gantt',
      'pdfjs-dist',
    ])
  })
})

describe('registerIcons', () => {
  it('una tabla vacía no cambia el registro', () => {
    const before = Object.entries(registry.icons)
    registry.registerIcons({})
    expect(Object.entries(registry.icons)).toEqual(before)
  })

  it('un nombre ya existente se sustituye sin tocar los demás', () => {
    registry.registerIcons({ home: probe('Propio') })
    expect(probeOf('home').attributes('data-probe')).toBe('Propio')
    expect(draw('home').find('svg').exists()).toBe(false)
    expect(BUILT_IN_ICONS.filter(([name, glyph]) => registry.icons[name] !== glyphs[glyph]).map(([name]) => name)).toEqual(['home'])
  })

  it('al registrar dos veces el mismo nombre gana el último', () => {
    registry.registerIcons({ home: probe('Primero') })
    registry.registerIcons({ home: probe('Segundo') })
    expect(probeOf('home').attributes('data-probe')).toBe('Segundo')
  })

  it('un segundo registro no borra lo añadido por el primero', () => {
    registry.registerIcons({ 'erp-uno': probe('Uno') })
    registry.registerIcons({ 'erp-dos': probe('Dos') })
    expect([probeOf('erp-uno').attributes('data-probe'), probeOf('erp-dos').attributes('data-probe')]).toEqual(['Uno', 'Dos'])
  })

  it('cambiar la tabla entregada después de registrar no altera el registro', () => {
    const extra = { 'erp-x': probe('Original') }
    registry.registerIcons(extra)
    extra['erp-x'] = probe('Alterado')
    expect(probeOf('erp-x').attributes('data-probe')).toBe('Original')
  })

  it.each([
    [undefined, undefined, '20', '2.5'],
    [32, 1, '32', '1'],
  ])('un icono animado registrado recibe size %s y stroke %s de NebulaIcon', (size, stroke, expectedSize, expectedStroke) => {
    registry.registerIcons({ 'erp-animado': probe('Animado') })
    const painted = draw('erp-animado', { size, stroke }).find('[data-probe]')
    expect([painted.attributes('data-size'), painted.attributes('data-stroke')]).toEqual([expectedSize, expectedStroke])
    expect([painted.attributes('aria-hidden'), painted.classes()]).toEqual(['true', ['n-icon']])
  })

  it.each(inherited)('el nombre propio %j se registra como un icono más y se pinta', (name) => {
    registry.registerIcons(Object.fromEntries([[name, probe('Heredado')]]))
    expect(Object.hasOwn(registry.icons, name)).toBe(true)
    expect(probeOf(name).attributes('data-probe')).toBe('Heredado')
  })

  it('registrar __proto__ desde JSON no cambia el prototipo del registro ni inventa nombres', () => {
    const prototype = Object.getPrototypeOf(registry.icons)
    registry.registerIcons(JSON.parse('{"__proto__": {"template": "<i />", "name": "Intruso", "polluted": {"name": "Colado"}}}'))
    expect(Object.getPrototypeOf(registry.icons)).toBe(prototype)
    expect([registry.icons.polluted, registry.icons.name]).toEqual([undefined, undefined])
    expect(draw('polluted').html()).toBe('')
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('un módulo recargado vuelve al registro de fábrica', async () => {
    registry.registerIcons({ home: probe('Propio') })
    vi.resetModules()
    const fresh = await import('../src/icons')
    expect(fresh.icons.home).toBe(glyphs.House)
  })
})

describe('API pública', () => {
  it('la librería exporta el mismo registro y la misma función', async () => {
    const library = await import('../src/index')
    expect(library.icons).toBe(registry.icons)
    expect(library.registerIcons).toBe(registry.registerIcons)
  })
})

describe('registerIcons solo acepta componentes', () => {
  it.each([[{ a3: {} }], [{ a4: [] }], [[{ render: () => null }]], [{ a5: { name: 'Solo nombre' } }]])('rechaza %j', async (extra) => {
    const registry = await import('../src/icons')
    const before = Object.keys(registry.icons)
    expect(() => registry.registerIcons(extra as never)).toThrow()
    expect(Object.keys(registry.icons)).toEqual(before)
  })
})

describe('registro reactivo', () => {
  it('un NebulaIcon ya montado pinta el icono que se registra después', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = draw('tardio')
    expect(wrapper.find('[data-probe]').exists()).toBe(false)
    registry.registerIcons({ tardio: probe('tardio') })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-probe="tardio"]').exists()).toBe(true)
  })
})
