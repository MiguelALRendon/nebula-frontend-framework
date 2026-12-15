import { reactive } from 'vue'

export interface Hotkey {
  keys: string
  label: string
  scope?: string
}

const registry = reactive<Hotkey[]>([])

export function registerHotkey(hotkey: Hotkey): () => void {
  const entry = reactive({ ...hotkey })
  registry.push(entry)
  return () => {
    const index = registry.indexOf(entry)
    if (index >= 0) registry.splice(index, 1)
  }
}

export function listHotkeys(scope?: string): Hotkey[] {
  return registry.filter((hotkey) => scope === undefined || hotkey.scope === scope)
}

export function resetHotkeys(): void {
  registry.splice(0)
}
