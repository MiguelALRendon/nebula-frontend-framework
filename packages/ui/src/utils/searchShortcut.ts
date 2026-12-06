const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export interface ShortcutEvent {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  target: EventTarget | null
}

export function shouldFocusSearch(event: ShortcutEvent, shortcut: string): boolean {
  if (shortcut === '' || event.key !== shortcut) return false
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  const target = event.target
  if (target instanceof Element && target.closest(EDITABLE) !== null) return false
  return true
}
