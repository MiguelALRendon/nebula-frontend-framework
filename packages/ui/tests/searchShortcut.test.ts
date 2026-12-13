import { describe, expect, it } from 'vitest'
import { shouldFocusSearch, type ShortcutEvent } from '../src/utils/searchShortcut'

const event = (overrides: Partial<ShortcutEvent> = {}): ShortcutEvent => ({
  key: '/',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  target: document.body,
  ...overrides,
})

describe('shouldFocusSearch', () => {
  it('con la tecla del atajo fuera de un campo enfoca', () => {
    expect(shouldFocusSearch(event(), '/')).toBe(true)
  })

  it.each(['a', '?', 'Enter', ''])('otra tecla %j no enfoca', (key) => {
    expect(shouldFocusSearch(event({ key }), '/')).toBe(false)
  })

  it('un atajo vacío nunca enfoca', () => {
    expect(shouldFocusSearch(event({ key: '' }), '')).toBe(false)
  })

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)('con %s no enfoca', (modifier) => {
    expect(shouldFocusSearch(event({ [modifier]: true }), '/')).toBe(false)
  })

  it.each(['input', 'textarea', 'select'])('con un %s como destino no enfoca', (tag) => {
    const target = document.createElement(tag)
    expect(shouldFocusSearch(event({ target }), '/')).toBe(false)
  })

  it('con un elemento dentro de un campo editable no enfoca', () => {
    const editable = document.createElement('div')
    editable.setAttribute('contenteditable', 'true')
    const inner = document.createElement('span')
    editable.append(inner)
    expect(shouldFocusSearch(event({ target: inner }), '/')).toBe(false)
  })

  it('contenteditable falso no bloquea el atajo', () => {
    const div = document.createElement('div')
    div.setAttribute('contenteditable', 'false')
    expect(shouldFocusSearch(event({ target: div }), '/')).toBe(true)
  })

  it('un destino que no es elemento no bloquea el atajo', () => {
    expect(shouldFocusSearch(event({ target: document }), '/')).toBe(true)
    expect(shouldFocusSearch(event({ target: null }), '/')).toBe(true)
  })

  it('un botón como destino no bloquea el atajo', () => {
    expect(shouldFocusSearch(event({ target: document.createElement('button') }), '/')).toBe(true)
  })
})
