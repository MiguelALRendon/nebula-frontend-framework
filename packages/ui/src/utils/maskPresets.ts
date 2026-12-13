import { applyMask, isComplete, tokenCount } from './mask'
import { useRegion } from './region'

export type NebulaMaskPreset = 'phone' | 'rfc' | 'clabe'
export type MaskReason = 'incomplete' | 'format' | 'checkDigit'

export interface MaskEngine {
  format: (text: string) => string
  validate: (masked: string) => MaskReason | null
}

const RFC_LETTER = /^[A-ZÑ&]$/
const RFC_FULL = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/
const CLABE_WEIGHTS = [3, 7, 1]
const CLABE_LENGTH = 18

export function formatRfc(text: string): string {
  let out = ''
  let letters = 0
  let digits = 0
  let suffix = 0
  for (const raw of [...text]) {
    const ch = raw.toUpperCase()
    const isDigit = /^[0-9]$/.test(ch)
    if (digits === 0 && letters < 4 && RFC_LETTER.test(ch)) {
      letters += 1
      out += ch
    } else if (digits < 6 && letters >= 3 && isDigit) {
      digits += 1
      out += ch
    } else if (digits === 6 && suffix < 3 && /^[A-Z0-9]$/.test(ch)) {
      suffix += 1
      out += ch
    }
  }
  return out
}

export function validateRfc(text: string): MaskReason | null {
  if (RFC_FULL.test(text)) return null
  return formatRfc(text) === text ? 'incomplete' : 'format'
}

export function clabeCheckDigit(first17: string): number {
  const sum = [...first17].reduce((total, digit, index) => total + ((Number(digit) * CLABE_WEIGHTS[index % 3]) % 10), 0)
  return (10 - (sum % 10)) % 10
}

export function validateClabe(masked: string): MaskReason | null {
  if (!/^[0-9]*$/.test(masked)) return 'format'
  if (masked.length !== CLABE_LENGTH) return 'incomplete'
  return clabeCheckDigit(masked.slice(0, CLABE_LENGTH - 1)) === Number(masked[CLABE_LENGTH - 1]) ? null : 'checkDigit'
}

export function phonePattern(region?: string): string {
  return useRegion(region).phoneMask ?? useRegion('mx').phoneMask ?? '###-###-####'
}

function patternEngine(pattern: string): MaskEngine {
  return {
    format: (text) => applyMask(text, pattern),
    validate: (masked) => (isComplete(masked, pattern) ? null : 'incomplete'),
  }
}

export type NebulaMaskDefinition = string | { format: (text: string) => string; validate?: (masked: string) => MaskReason | null }

const engines = new Map<string, (region?: string) => MaskEngine>([
  ['phone', (region) => patternEngine(phonePattern(region))],
  ['rfc', () => ({ format: formatRfc, validate: validateRfc })],
  ['clabe', () => ({ format: (text) => applyMask(text, '#'.repeat(CLABE_LENGTH)), validate: validateClabe })],
])
const unresolved = new Set<string>()

export function registerMask(name: string, definition: NebulaMaskDefinition): void {
  if (typeof name !== 'string' || name.trim() === '') throw new Error('Falta el nombre de la máscara')
  if (engines.has(name)) throw new Error(`Máscara ya registrada: «${name}»`)
  if (typeof definition === 'string') {
    if (tokenCount(definition) === 0) throw new Error(`La máscara «${name}» no tiene posiciones editables`)
    engines.set(name, () => patternEngine(definition))
    return
  }
  const { format, validate = () => null } = definition ?? {}
  if (typeof format !== 'function' || typeof validate !== 'function') throw new Error(`La máscara «${name}» necesita funciones format y validate`)
  engines.set(name, () => ({ format, validate }))
}

export function engineFor(mask: string, region?: string): MaskEngine {
  const named = engines.get(mask)
  if (named) return named(region)
  if (tokenCount(mask) === 0 && !unresolved.has(mask)) {
    unresolved.add(mask)
    console.warn(`Máscara sin resolver: «${mask}» no es un nombre registrado ni un patrón con posiciones editables.`)
  }
  return patternEngine(mask)
}
