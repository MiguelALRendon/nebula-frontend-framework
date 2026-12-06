import { computed, ref } from 'vue'
import type { NebulaI18n } from './i18n'
import { formatMoney, formatNumber, getNumberSeparators, useRegion } from './region'
import { decimalsOf } from './slider'

export type NumericKind = 'number' | 'currency' | 'percent'
export type NumericMessage = 'invalid' | 'range' | null

export interface NumericSpec {
  kind: NumericKind
  min?: number
  max?: number
  step?: number
  precision?: number
  region?: string
  currency?: string
  allowNegative?: boolean
}

export type CommitResult = { kind: 'empty' } | { kind: 'invalid' } | { kind: 'ok'; value: number; clamped: boolean }

const MAX_DIGITS = 20
const WHITESPACE = /[\s  ]/g

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const finiteOrUndefined = (value: number | undefined): number | undefined => (typeof value === 'number' && Number.isFinite(value) ? value : undefined)

export function parseNumber(text: string, separators: { decimal: string; group: string }): number | null {
  const { decimal, group } = separators
  let clean = text.trim().replace(/−/g, '-')
  if (group.trim() === '' && group !== '') clean = clean.replace(WHITESPACE, group)
  if (clean === '' || !/\d/.test(clean)) return null
  const groups = group === '' ? '' : `\\d{1,3}(?:${escapeRegExp(group)}\\d{3})+|`
  const pattern = new RegExp(`^-?(?:${groups}\\d+)?(?:${escapeRegExp(decimal)}\\d*)?$`)
  if (!pattern.test(clean)) return null
  const digitsOnly = group === '' ? clean : clean.split(group).join('')
  const value = Number(digitsOnly.replace(decimal, '.'))
  if (!Number.isFinite(value)) return null
  return value === 0 ? 0 : value
}

export function clampNumber(value: number, min?: number, max?: number): number {
  const lower = finiteOrUndefined(min)
  const upper = finiteOrUndefined(max)
  const effectiveUpper = lower !== undefined && upper !== undefined && lower > upper ? lower : upper
  let result = value
  if (effectiveUpper !== undefined && result > effectiveUpper) result = effectiveUpper
  if (lower !== undefined && result < lower) result = lower
  return result
}

export function roundTo(value: number, digits: number): number {
  const rounded = Number(value.toFixed(Math.min(MAX_DIGITS, Math.max(0, digits))))
  return rounded === 0 ? 0 : rounded
}

export function stepNumber(base: number, direction: 1 | -1, step: number, precision?: number): number {
  return roundTo(base + direction * step, precision ?? Math.max(decimalsOf(base), decimalsOf(step)))
}

export const stepOf = (step: number | undefined): number => (typeof step === 'number' && step > 0 && Number.isFinite(step) ? step : 1)

export function rangeMessageKey(min?: number, max?: number): 'nebula.numeric.outOfRange' | 'nebula.numeric.atLeast' | 'nebula.numeric.atMost' {
  const hasMin = finiteOrUndefined(min) !== undefined
  const hasMax = finiteOrUndefined(max) !== undefined
  if (hasMin && hasMax) return 'nebula.numeric.outOfRange'
  return hasMin ? 'nebula.numeric.atLeast' : 'nebula.numeric.atMost'
}

export function currencyDigits(locale: string, currency: string): number {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
}

export function currencySymbol(locale: string, currency: string): string {
  const parts = new Intl.NumberFormat(locale, { style: 'currency', currency, currencySign: 'standard' }).formatToParts(0)
  return parts.filter((part) => part.type === 'currency').map((part) => part.value).join('')
}

export function useNumericField(spec: () => NumericSpec) {
  const region = () => useRegion(spec().region)
  const currency = (): string => {
    const wanted = spec().currency
    return wanted !== undefined && Intl.supportedValuesOf('currency').includes(wanted) ? wanted : region().currency
  }
  const digits = (): number | undefined => (spec().kind === 'currency' ? currencyDigits(region().locale, currency()) : spec().precision)
  const bounds = (): { min?: number; max?: number } => {
    const current = spec()
    const min = finiteOrUndefined(current.min)
    const max = finiteOrUndefined(current.max)
    const floor = current.kind === 'currency' && current.allowNegative === false ? Math.max(min ?? 0, 0) : min
    return { min: floor, max: floor !== undefined && max !== undefined && floor > max ? floor : max }
  }
  const fractionDigits = (): number => digits() ?? MAX_DIGITS

  const parse = (text: string): number | null => {
    const separators = getNumberSeparators(spec().region)
    const symbol = spec().kind === 'currency' ? currencySymbol(region().locale, currency()) : ''
    const stripped = symbol === '' ? text : text.split(symbol).join('')
    const unspaced = spec().kind === 'currency' && separators.group.trim() !== '' ? stripped.replace(WHITESPACE, '') : stripped
    return parseNumber(unspaced, separators)
  }

  const format = (value: number): string => {
    const context = { region: spec().region }
    if (spec().kind !== 'currency') return formatNumber(value, { maximumFractionDigits: fractionDigits() }, context)
    if (spec().currency === undefined || currency() === region().currency) return formatMoney(value, { currencySign: 'standard' }, context)
    return new Intl.NumberFormat(region().locale, { style: 'currency', currency: currency(), currencySign: 'standard' }).format(value)
  }

  const formatEdit = (value: number): string =>
    formatNumber(value, { useGrouping: false, maximumFractionDigits: fractionDigits() }, { region: spec().region })

  const clamp = (value: number): number => clampNumber(value, bounds().min, bounds().max)
  const stepFrom = (base: number, direction: 1 | -1): number => clamp(stepNumber(base, direction, stepOf(spec().step), digits()))

  const commit = (text: string): CommitResult => {
    if (text.trim() === '') return { kind: 'empty' }
    const parsed = parse(text)
    if (parsed === null) return { kind: 'invalid' }
    const signed = spec().kind === 'currency' && spec().allowNegative === false ? Math.abs(parsed) : parsed
    const rounded = digits() === undefined ? signed : roundTo(signed, digits()!)
    const value = clamp(rounded)
    return { kind: 'ok', value, clamped: value !== rounded }
  }

  return { parse, format, formatEdit, clamp, stepFrom, commit, bounds, currency }
}

export interface NumericUi {
  i18n: NebulaI18n
  describeId: string
  error: () => string | undefined
  hint: () => string | undefined
  editable: () => boolean
  extraDescribe?: string
  formatBound?: (value: number) => string
}

export function useNumericEditor(spec: () => NumericSpec, model: () => number | null | undefined, emit: (value: number | null) => void, ui: NumericUi) {
  const field = useNumericField(spec)
  const draft = ref<string | null>(null)
  const message = ref<NumericMessage>(null)
  const focused = ref(false)
  const value = computed<number | null>(() => {
    const current = model()
    return typeof current === 'number' && Number.isFinite(current) ? current : null
  })
  const text = computed(() => {
    if (draft.value !== null) return draft.value
    if (value.value === null) return ''
    return focused.value ? field.formatEdit(value.value) : field.format(value.value)
  })
  const atMin = computed(() => value.value !== null && field.bounds().min !== undefined && value.value <= field.bounds().min!)
  const atMax = computed(() => value.value !== null && field.bounds().max !== undefined && value.value >= field.bounds().max!)
  const showBound = (bound: number | undefined): string => (bound === undefined ? '' : (ui.formatBound ?? field.format)(bound))
  const messageText = computed(() => {
    const external = ui.error()
    if (external) return external
    if (message.value === 'invalid') return ui.i18n.t('nebula.numeric.invalid')
    if (message.value === 'range') {
      const { min, max } = field.bounds()
      return ui.i18n.t(rangeMessageKey(min, max), { min: showBound(min), max: showBound(max) })
    }
    return ''
  })
  const describedBy = computed(() => [ui.extraDescribe, messageText.value || ui.hint() ? ui.describeId : undefined].filter(Boolean).join(' ') || undefined)
  const aria = computed(() => ({
    'aria-valuemin': field.bounds().min,
    'aria-valuemax': field.bounds().max,
    'aria-valuenow': value.value ?? undefined,
    'aria-invalid': messageText.value !== '' ? ('true' as const) : undefined,
    'aria-describedby': describedBy.value,
  }))

  const change = (next: number | null): void => {
    if (next !== value.value) emit(next)
  }

  function onFocus(): void {
    focused.value = true
  }

  function onInput(next: string): void {
    draft.value = next
    message.value = null
  }

  function onInputEvent(event: Event): void {
    if (ui.editable()) onInput((event.target as HTMLInputElement).value)
  }

  function commit(): void {
    if (draft.value === null) return
    const result = field.commit(draft.value)
    draft.value = null
    if (result.kind === 'invalid') {
      message.value = 'invalid'
      return
    }
    message.value = result.kind === 'ok' && result.clamped ? 'range' : null
    change(result.kind === 'ok' ? result.value : null)
  }

  function onBlur(): void {
    focused.value = false
    commit()
  }

  function stepBy(direction: 1 | -1): void {
    const typed = draft.value === null ? null : field.parse(draft.value)
    const base = typed ?? value.value ?? 0
    const next = field.stepFrom(base, direction)
    message.value = null
    if (draft.value !== null) draft.value = field.formatEdit(next)
    change(next)
  }

  function onKeydown(event: KeyboardEvent): void {
    if (!ui.editable()) return
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      stepBy(event.key === 'ArrowUp' ? 1 : -1)
    } else if (event.key === 'Enter') {
      commit()
    }
  }

  function onWheel(event: WheelEvent, isFocused: boolean): void {
    if (!ui.editable() || !isFocused || event.deltaY === 0) return
    event.preventDefault()
    stepBy(event.deltaY < 0 ? 1 : -1)
  }

  return { field, text, value, message, messageText, describedBy, aria, atMin, atMax, onFocus, onBlur, onInput, onInputEvent, commit, stepBy, onKeydown, onWheel }
}
