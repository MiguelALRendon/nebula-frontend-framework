import type { FormFieldDef, FormModel, FormRules } from '../components/NebulaForm.types'
import { dateFrom, parseIso } from './date/iso'
import { isPlainObject } from './object'
import { sanitizeValue } from './sanitize'

export type FormMessage =
  | { key: 'required' | 'pattern' | 'number' }
  | { key: 'minLength' | 'maxLength'; params: { count: number } }
  | { key: 'min' | 'max'; params: { value: number } }
  | { text: string }

const ISO_DATE_TIME = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/

const isIsoDateTime = (text: string): boolean => parseIso(ISO_DATE_TIME.exec(text)?.[1]) !== null

const isAbsent = (value: unknown): boolean => value === undefined || value === null

const isEmpty = (value: unknown): boolean => isAbsent(value) || value === ''

const isBlank = (value: unknown): boolean => isEmpty(value) || value === false

export function ownValue(model: FormModel, name: string): unknown {
  const value = model[name]
  return Object.hasOwn(model, name) ? value : undefined
}

export const isRequired = (field: FormFieldDef): boolean => !!(field.required || field.rules?.required)

export const isVisible = (field: FormFieldDef, model: FormModel): boolean => (field.visibleWhen ? !!field.visibleWhen(model) : true)

function brokenConstraint(rules: FormRules, value: unknown): FormMessage | undefined {
  if (typeof value === 'string') {
    if (rules.minLength !== undefined && value.length < rules.minLength) return { key: 'minLength', params: { count: rules.minLength } }
    if (rules.maxLength !== undefined && value.length > rules.maxLength) return { key: 'maxLength', params: { count: rules.maxLength } }
    if (rules.pattern && value.search(rules.pattern) === -1) return { key: 'pattern' }
  }
  if (typeof value === 'number') {
    if (rules.min !== undefined && value < rules.min) return { key: 'min', params: { value: rules.min } }
    if (rules.max !== undefined && value > rules.max) return { key: 'max', params: { value: rules.max } }
  }
  return undefined
}

export function validateField(field: FormFieldDef, value: unknown, model: FormModel): FormMessage | undefined {
  if (isRequired(field) && (isEmpty(value) || value === false)) return { key: 'required' }
  const broken = isEmpty(value) ? undefined : brokenConstraint(field.rules ?? {}, value)
  if (broken) return broken
  const text = field.rules?.validate?.(value, model)
  return text ? { text } : undefined
}

export function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || String(value).trim() === '') return undefined
  const result = Number(value)
  return Number.isFinite(result) ? result : undefined
}

export function toDate(value: unknown): Date | undefined {
  if (!(value instanceof Date) && (typeof value !== 'string' || !isIsoDateTime(value))) return undefined
  const date = value instanceof Date ? value : dateFrom(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function normalizeValue(field: FormFieldDef, value: unknown, sanitize: boolean): unknown {
  const clean = sanitize ? sanitizeValue(value) : value
  return field.control === 'number' ? toNumber(clean) : clean
}

export function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item: unknown) => cloneValue(item)) as T
  if (value instanceof Date) return new Date(value.getTime()) as T
  if (isPlainObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneValue(item)])) as T
  return value
}

export function normalizeModel(model: FormModel, fields: readonly FormFieldDef[], sanitize: boolean): FormModel {
  const result = sanitize ? sanitizeValue(model) : cloneValue(model)
  for (const field of fields) if (field.control === 'number' && Object.hasOwn(result, field.name)) result[field.name] = toNumber(result[field.name])
  return result
}

export function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (isAbsent(a)) return isBlank(b)
  if (isAbsent(b)) return isBlank(a)
  if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime())
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, index) => isEqual(item, b[index]))
  if (isPlainObject(a) && isPlainObject(b)) return Object.keys({ ...a, ...b }).every((key) => isEqual(ownValue(a, key), ownValue(b, key)))
  return false
}
