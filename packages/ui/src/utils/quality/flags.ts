export interface FlagSpec {
  missing: string
  spaced?: boolean
  allowEmpty?: boolean
}
export interface Argument {
  flag: string | null
  value: string
}

export function parseFlags(argv: string[], specs: Record<string, FlagSpec>): Argument[] {
  const result: Argument[] = []
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]
    if (!arg.startsWith('--')) {
      result.push({ flag: null, value: arg })
      continue
    }
    const equals = arg.indexOf('=')
    const flag = equals === -1 ? arg : arg.slice(0, equals)
    const spec = Object.hasOwn(specs, flag) ? specs[flag] : undefined
    if (!spec || (equals === -1 && spec.spaced === false)) throw new Error(`argumento desconocido: ${arg}`)
    const value = equals === -1 ? argv[++index] : arg.slice(equals + 1)
    const empty = value === '' && !spec.allowEmpty
    if (value === undefined || empty || (equals === -1 && value.startsWith('--'))) throw new Error(spec.missing)
    result.push({ flag, value })
  }
  return result
}

export function rejectPositionals(argv: Argument[]): Argument[] {
  const loose = argv.find((argument) => argument.flag === null)
  if (loose) throw new Error(`argumento desconocido: ${loose.value}`)
  return argv
}

export const BASE_FLAG: FlagSpec = { missing: '--base requiere una referencia' }
