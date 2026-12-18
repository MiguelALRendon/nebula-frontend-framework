const KEY_ALIASES: Record<string, string> = {
  ctrl: 'ctrl',
  control: 'ctrl',
  shift: 'shift',
  mayus: 'shift',
  mayús: 'shift',
  mayusculas: 'shift',
  mayúsculas: 'shift',
  alt: 'alt',
  meta: 'meta',
  cmd: 'meta',
  command: 'meta',
  enter: 'enter',
  intro: 'enter',
  return: 'enter',
  escape: 'escape',
  esc: 'escape',
  arrowup: 'up',
  up: 'up',
  arrowdown: 'down',
  down: 'down',
  arrowleft: 'left',
  left: 'left',
  arrowright: 'right',
  right: 'right',
}

export function specialKey(key: string): string | undefined {
  const name = key.trim().toLowerCase()
  return Object.hasOwn(KEY_ALIASES, name) ? KEY_ALIASES[name] : undefined
}

export function splitKeys(combo: string): string[] {
  return combo
    .split(/\s*\+\s*(?=\S)|\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
}
