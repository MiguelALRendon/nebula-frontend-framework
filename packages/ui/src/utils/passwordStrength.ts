const COMMON = new Set(['password', 'password1', '123456', '12345678', '123456789', 'qwerty', '111111', 'abc123', 'admin', 'contraseña'])
const MIN_LENGTH = 8
const LONG_LENGTH = 12

export type Strength = 0 | 1 | 2 | 3 | 4

export function characterClasses(text: string): number {
  return [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((pattern) => pattern.test(text)).length
}

export function passwordStrength(text: string): Strength {
  const length = [...text].length
  if (length === 0 || COMMON.has(text.toLowerCase())) return 0
  const classes = characterClasses(text)
  if (length < MIN_LENGTH) return classes >= 3 ? 1 : 0
  if (length >= LONG_LENGTH && classes >= 3) return 4
  if (classes >= 3 || (length >= LONG_LENGTH && classes === 2)) return 3
  return classes === 2 ? 2 : 1
}
