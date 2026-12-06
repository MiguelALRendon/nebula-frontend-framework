type Slot = { token: false; ch: string } | { token: true; accepts: (ch: string) => boolean }

const TOKENS: Record<string, (ch: string) => boolean> = {
  '#': (ch) => /^[0-9]$/.test(ch),
  A: (ch) => /^\p{L}$/u.test(ch),
  '*': (ch) => /^[\p{L}\p{N}]$/u.test(ch),
}

function parsePattern(pattern: string): Slot[] {
  const slots: Slot[] = []
  const chars = [...pattern]
  for (let index = 0; index < chars.length; index += 1) {
    const ch = chars[index]
    if (ch === '\\' && index + 1 < chars.length) {
      index += 1
      slots.push({ token: false, ch: chars[index] })
    } else if (ch in TOKENS) {
      slots.push({ token: true, accepts: TOKENS[ch] })
    } else {
      slots.push({ token: false, ch })
    }
  }
  return slots
}

export function applyMask(text: string, pattern: string): string {
  const slots = parsePattern(pattern)
  let out = ''
  let pending = ''
  let index = 0
  for (const ch of [...text]) {
    let next = index
    let literals = ''
    while (next < slots.length && !slots[next].token) {
      literals += (slots[next] as { ch: string }).ch
      next += 1
    }
    const slot = slots[next]
    if (literals !== '' && ch === [...literals][0]) {
      pending += literals
      index = next
    } else if (slot?.token && slot.accepts(ch)) {
      out += pending + literals + ch
      pending = ''
      index = next + 1
    }
  }
  return out
}

export function unmask(text: string, pattern: string): string {
  const slots = parsePattern(pattern)
  const masked = [...applyMask(text, pattern)]
  let data = ''
  let position = 0
  for (const slot of slots) {
    if (position >= masked.length) break
    if (slot.token) data += masked[position]
    position += 1
  }
  return data
}

export function tokenCount(pattern: string): number {
  return parsePattern(pattern).filter((slot) => slot.token).length
}

export function isComplete(text: string, pattern: string): boolean {
  return [...unmask(text, pattern)].length === tokenCount(pattern)
}
