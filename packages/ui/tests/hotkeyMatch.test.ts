import { describe, expect, it } from 'vitest'
import { hotkeyKeys, matchesHotkey, parseHotkey } from '../src/utils/hotkeyMatch'

const event = (key: string, modifiers: Partial<Record<'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey', boolean>> = {}) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...modifiers,
})

describe('hotkeyMatch', () => {
  it('parseHotkey rechaza entradas vacías, sin tecla o con modificadores desconocidos', () => {
    for (const bad of ['', '  ', 'mod+', 'ctrl', 'hyper+k', undefined as unknown as string, 7 as unknown as string]) expect(parseHotkey(bad)).toBeNull()
  })

  it('parseHotkey lee modificadores y alias', () => {
    expect(parseHotkey('mod+k')).toEqual({ key: 'k', mod: true, ctrl: false, meta: false, alt: false, shift: false })
    expect(parseHotkey(' Control + Shift + P ')).toMatchObject({ key: 'p', ctrl: true, shift: true })
    expect(parseHotkey('cmd+alt+x')).toMatchObject({ meta: true, alt: true })
    expect(parseHotkey('Escape')).toMatchObject({ key: 'escape' })
  })

  it('mod acepta Ctrl o Cmd pero no la tecla sola ni con Alt o Mayús de más', () => {
    const hotkey = parseHotkey('mod+k')!
    expect(matchesHotkey(event('k', { ctrlKey: true }), hotkey)).toBe(true)
    expect(matchesHotkey(event('K', { metaKey: true }), hotkey)).toBe(true)
    expect(matchesHotkey(event('k'), hotkey)).toBe(false)
    expect(matchesHotkey(event('k', { ctrlKey: true, altKey: true }), hotkey)).toBe(false)
    expect(matchesHotkey(event('k', { ctrlKey: true, shiftKey: true }), hotkey)).toBe(false)
    expect(matchesHotkey(event('j', { ctrlKey: true }), hotkey)).toBe(false)
    expect(matchesHotkey({ ...event('k', { ctrlKey: true }), key: undefined as unknown as string }, hotkey)).toBe(false)
  })

  it('un atajo explícito exige exactamente sus modificadores', () => {
    const hotkey = parseHotkey('ctrl+shift+p')!
    expect(matchesHotkey(event('p', { ctrlKey: true, shiftKey: true }), hotkey)).toBe(true)
    expect(matchesHotkey(event('p', { ctrlKey: true }), hotkey)).toBe(false)
    expect(matchesHotkey(event('p', { ctrlKey: true, shiftKey: true, metaKey: true }), hotkey)).toBe(false)
  })

  it('hotkeyKeys elige Ctrl o Cmd según la plataforma', () => {
    expect(hotkeyKeys(parseHotkey('mod+k')!, false)).toEqual(['Ctrl', 'K'])
    expect(hotkeyKeys(parseHotkey('mod+k')!, true)).toEqual(['Cmd', 'K'])
    expect(hotkeyKeys(parseHotkey('ctrl+meta+alt+shift+Escape')!, false)).toEqual(['Ctrl', 'Cmd', 'Alt', 'Shift', 'escape'])
  })
})
