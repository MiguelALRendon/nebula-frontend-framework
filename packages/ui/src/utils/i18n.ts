import { hasInjectionContext, inject, reactive, type InjectionKey } from 'vue'
import { en } from './i18n/en'
import { es } from './i18n/es'

export type NebulaLocale = 'es' | 'en' | 'ja'
export type Dictionary = Record<string, string>
export type TranslateParams = Record<string, string | number>
export interface NebulaI18n {
  readonly locale: NebulaLocale
  t(key: string, params?: TranslateParams): string
}

type Dictionaries = Record<NebulaLocale, Dictionary>

export const NEBULA_I18N: InjectionKey<NebulaI18n> = Symbol('nebula-i18n')

const toLocale = (value: unknown): NebulaLocale => (value === 'en' || value === 'ja' ? value : 'es')
const toDictionary = (entries?: Dictionary): Dictionary => Object.assign(Object.create(null) as Dictionary, entries)
const toDictionaries = (source: Partial<Dictionaries> = {}) =>
  reactive<Dictionaries>({ es: toDictionary(source.es), en: toDictionary(source.en), ja: toDictionary(source.ja) })
const interpolate = (text: string, params: TranslateParams) =>
  text.replace(/\{(\w+)\}/g, (placeholder, name: string) => (Object.hasOwn(params, name) ? String(params[name] ?? placeholder) : placeholder))

const shared = toDictionaries({ es, en })
const active = reactive({ locale: 'es' as NebulaLocale })

function buildI18n(state: { locale: NebulaLocale }, own: Dictionaries): NebulaI18n {
  return {
    get locale() {
      return state.locale
    },
    t(key, params = {}) {
      const english = state.locale === 'ja' ? [own.en, shared.en] : []
      const source = [own[state.locale], shared[state.locale], ...english, own.es, shared.es].find((entries) => key in entries)
      return source ? interpolate(source[key], params) : key
    },
  }
}

const globalI18n = buildI18n(active, toDictionaries())

export function createI18n(options: { locale?: NebulaLocale; dictionaries?: Partial<Record<NebulaLocale, Dictionary>> } = {}): NebulaI18n {
  return buildI18n({ locale: toLocale(options.locale) }, toDictionaries(options.dictionaries))
}

export const globalLocale = (): NebulaLocale => active.locale

export function useI18n(): NebulaI18n {
  return (hasInjectionContext() && inject(NEBULA_I18N, null)) || globalI18n
}

export function setLocale(locale: NebulaLocale) {
  active.locale = toLocale(locale)
}

export function extendDictionary(locale: NebulaLocale, entries: Dictionary) {
  Object.assign(shared[toLocale(locale)], entries)
}
