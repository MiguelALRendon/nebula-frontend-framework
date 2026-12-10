export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase()
}

export function matchesText(label: string, query: string): boolean {
  return normalizeText(label).includes(normalizeText(query.trim()))
}
