import { watch } from 'vue'
import { clamp } from './number'

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const target = clamp(to, 0, list.length - 1)
  if (from < 0 || from >= list.length || from === target) return list
  const next = [...list]
  next.splice(target, 0, ...next.splice(from, 1))
  return next
}

export function repeatedIds(ids: string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
}

export function occurrenceKeys(ids: string[]): string[] {
  const seen = new Map<string, number>()
  return ids.map((id) => {
    const count = seen.get(id) ?? 0
    seen.set(id, count + 1)
    return count ? `${id}\u0000${count}` : id
  })
}

export function useDuplicateWarning(component: string, ids: () => string[]): void {
  watch(
    () => ids().join(', '),
    (repeated) => {
      if (repeated) console.warn(`${component}: ids repetidos: ${repeated}.`)
    },
    { immediate: true },
  )
}
