export interface MentionOption {
  id: string
  label: string
}

export interface MentionPart {
  text: string
  mention: boolean
}

const QUERY = /(?:^|\s)@([^\s@]*)$/
const TOKEN = /(@[^\s@]+)/
const TRAILING = /^(.+?)([.,;:!?)\]]+)$/

export function mentionQuery(text: string, caret: number): string | null {
  const found = QUERY.exec(text.slice(0, caret))
  return found ? found[1] : null
}

export function applyMention(text: string, caret: number, id: string): { text: string; caret: number } | null {
  const before = text.slice(0, caret)
  const found = QUERY.exec(before)
  if (!found) return null
  const start = before.length - found[1].length - 1
  const head = `${before.slice(0, start)}@${id} `
  return { text: head + text.slice(caret), caret: head.length }
}

export function toMentionMap(list: unknown): Map<string, string> {
  const map = new Map<string, string>()
  for (const item of Array.isArray(list) ? list : []) {
    if (typeof item === 'object' && item !== null && typeof item.id === 'string' && typeof item.label === 'string' && !map.has(item.id))
      map.set(item.id, item.label)
  }
  return map
}

export function splitMentions(body: string, known: ReadonlyMap<string, string>): MentionPart[] {
  const parts: MentionPart[] = []
  const push = (text: string, mention: boolean) => {
    if (text !== '') parts.push({ text, mention })
  }
  for (const piece of String(body ?? '').split(TOKEN)) {
    const id = piece.startsWith('@') ? piece.slice(1) : undefined
    const trimmed = id === undefined ? null : TRAILING.exec(id)
    if (id !== undefined && known.has(id)) push(`@${known.get(id)}`, true)
    else if (trimmed && known.has(trimmed[1])) {
      push(`@${known.get(trimmed[1])}`, true)
      push(trimmed[2], false)
    } else push(piece, false)
  }
  return parts
}
