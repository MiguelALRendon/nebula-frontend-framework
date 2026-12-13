import { stripMarkup } from './markup'
import { isPlainObject } from './object'

const CONTROL_CHARACTERS = /(?![\n\t])\p{Cc}/gu
export function sanitizeValue<T>(value: T): T {
  if (typeof value === 'string') return stripMarkup(value.replace(CONTROL_CHARACTERS, '')).trim() as T
  if (Array.isArray(value)) return value.map((item: unknown) => sanitizeValue(item)) as T
  if (isPlainObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeValue(item)])) as T
  return value
}
