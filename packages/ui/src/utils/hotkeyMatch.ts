export interface HotkeySpec {
  key: string
  mod: boolean
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

export interface HotkeyEvent {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}

const MODIFIERS: Record<string, keyof Omit<HotkeySpec, 'key'>> = {
  mod: 'mod',
  ctrl: 'ctrl',
  control: 'ctrl',
  meta: 'meta',
  cmd: 'meta',
  command: 'meta',
  alt: 'alt',
  shift: 'shift',
}

export function parseHotkey(spec: string): HotkeySpec | null {
  if (typeof spec !== 'string') return null
  const parts = spec
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
  const key = parts.pop()
  if (!key || (key in MODIFIERS && parts.length === 0)) return null
  const hotkey: HotkeySpec = { key, mod: false, ctrl: false, meta: false, alt: false, shift: false }
  for (const part of parts) {
    if (!(part in MODIFIERS)) return null
    hotkey[MODIFIERS[part]] = true
  }
  return hotkey
}

export function matchesHotkey(event: HotkeyEvent, hotkey: HotkeySpec): boolean {
  if (typeof event.key !== 'string' || event.key.toLowerCase() !== hotkey.key) return false
  const modifiers = hotkey.mod ? event.ctrlKey || event.metaKey : event.ctrlKey === hotkey.ctrl && event.metaKey === hotkey.meta
  return modifiers && event.altKey === hotkey.alt && event.shiftKey === hotkey.shift
}

export function hotkeyKeys(hotkey: HotkeySpec, mac: boolean): string[] {
  const keys = [
    hotkey.mod ? (mac ? 'Cmd' : 'Ctrl') : '',
    hotkey.ctrl ? 'Ctrl' : '',
    hotkey.meta ? 'Cmd' : '',
    hotkey.alt ? 'Alt' : '',
    hotkey.shift ? 'Shift' : '',
  ]
  return [...keys.filter(Boolean), hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key]
}
