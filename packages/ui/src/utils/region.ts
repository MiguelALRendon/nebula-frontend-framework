import { reactive } from 'vue'
import { globalLocale, type NebulaLocale } from './i18n'

export interface RegionalFormat { id: string; locale: string; currency: string; firstDayOfWeek: 0 | 1; phoneMask?: string; postalMask?: string }
export interface FormatContext { region?: string; lang?: NebulaLocale }

const fallback = 'mx'
const base: RegionalFormat[] = [
  { id: 'mx', locale: 'es-MX', currency: 'MXN', firstDayOfWeek: 1, phoneMask: '###-###-####', postalMask: '#####' },
  { id: 'us', locale: 'en-US', currency: 'USD', firstDayOfWeek: 0, phoneMask: '(###) ###-####', postalMask: '#####' },
  { id: 'ca', locale: 'en-CA', currency: 'CAD', firstDayOfWeek: 0, phoneMask: '(###) ###-####', postalMask: 'A#A #A#' },
]
const regions = reactive(new Map<string, RegionalFormat>(base.map((format) => [format.id, Object.freeze(format)])))
const warned = new Set<string>()

export const regionState = reactive({ active: fallback })

function known(id: string) {
  if (regions.has(id)) return id
  if (!warned.has(id)) {
    warned.add(id)
    console.warn(`Región desconocida: «${id}». Se usa «${fallback}».`)
  }
  return fallback
}

export function setRegion(id: string): void {
  regionState.active = known(id)
}

export function useRegion(id?: string): RegionalFormat {
  return regions.get(known(id ?? regionState.active))!
}

const isLocale = (value: unknown) => {
  if (typeof value !== 'string') return false
  try { return Intl.DateTimeFormat.supportedLocalesOf(value).length > 0 } catch { return false }
}

function checked(entry: RegionalFormat): RegionalFormat {
  const { id, locale, currency, firstDayOfWeek, phoneMask, postalMask } = (entry ?? {}) as RegionalFormat
  if (typeof id !== 'string' || id === '') throw new Error('Falta el id de la región')
  if (!isLocale(locale)) throw new Error(`Locale no válido en la región «${id}»: ${locale}`)
  if (!Intl.supportedValuesOf('currency').includes(currency)) throw new Error(`Moneda no válida en la región «${id}»: ${currency}`)
  if (firstDayOfWeek !== 0 && firstDayOfWeek !== 1) throw new Error(`Primer día de la semana no válido en la región «${id}»: ${firstDayOfWeek}`)
  return Object.freeze({ id, locale, currency, firstDayOfWeek, phoneMask, postalMask })
}

function addRegions(list: RegionalFormat[]) {
  const batch = new Map<string, RegionalFormat>()
  for (const entry of list) {
    const format = checked(entry)
    if (regions.has(format.id) || batch.has(format.id)) throw new Error(`Región ya registrada: «${format.id}»`)
    batch.set(format.id, format)
  }
  for (const [id, format] of batch) regions.set(id, format)
}

export function registerRegion(format: RegionalFormat): void {
  addRegions([format])
}

export function loadRegions(config: string | RegionalFormat[]): void {
  const list: unknown = typeof config === 'string' ? JSON.parse(config) : config
  if (!Array.isArray(list)) throw new Error('La configuración de regiones debe ser un arreglo')
  addRegions(list)
}

function toDate(value: Date | string | number) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(value)
  const exists = new Date(`${value}T00:00:00Z`).getUTCDate() === Number(value.slice(8))
  return new Date(exists ? `${value}T12:00:00` : Number.NaN)
}

const hasWords = ({ month, weekday, dateStyle }: Intl.DateTimeFormatOptions) =>
  ['long', 'short', 'narrow'].includes(month as string) || weekday !== undefined || ['long', 'full', 'medium'].includes(dateStyle as string)

function wordsTag(locale: string, lang: NebulaLocale) {
  const { language, region } = new Intl.Locale(locale)
  if (language === lang) return locale
  return region ? `${lang}-${region}` : lang
}

export function formatDate(value: Date | string | number, options: Intl.DateTimeFormatOptions = {}, context: FormatContext = {}): string {
  const { locale } = useRegion(context.region)
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return ''
  const tag = hasWords(options) ? wordsTag(locale, context.lang ?? globalLocale()) : locale
  return new Intl.DateTimeFormat(tag, options).format(date)
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions, context: FormatContext = {}): string {
  return new Intl.NumberFormat(useRegion(context.region).locale, options).format(value)
}

const SIZE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const
const SIZE_STEP = 1024

export function formatSize(bytes: number, context: FormatContext = {}): string {
  let value = Number.isFinite(bytes) ? Math.max(0, bytes) : 0
  let unit = 0
  while (value >= SIZE_STEP && unit < SIZE_UNITS.length - 1) {
    value /= SIZE_STEP
    unit += 1
  }
  return formatNumber(value, { style: 'unit', unit: SIZE_UNITS[unit], maximumFractionDigits: 1 }, context)
}

export function formatMoney(value: number, options?: Intl.NumberFormatOptions, context: FormatContext = {}): string {
  const { locale, currency } = useRegion(context.region)
  return new Intl.NumberFormat(locale, { ...options, style: 'currency', currency }).format(value)
}

export function getNumberSeparators(regionId?: string): { decimal: string; group: string } {
  const parts = new Intl.NumberFormat(useRegion(regionId).locale).formatToParts(1234567.8)
  const separator = (type: 'decimal' | 'group') => parts.find((part) => part.type === type)?.value ?? ''
  return { decimal: separator('decimal'), group: separator('group') }
}
